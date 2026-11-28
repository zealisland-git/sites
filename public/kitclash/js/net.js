// Friend duels: the two browsers talk directly to each other (WebRTC). The server only passes the
// connection details across once, under a short room code that expires after a few minutes.

const API = new URL('../api/kitclash/', location.href).href;
const ICE = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];

async function api(method, path, body) {
  const r = await fetch(API + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'The server did not answer. Try again.'); e.status = r.status; throw e; }
  return j;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

// wait for the browser to list its addresses (two seconds is plenty)
function gathered(pc) {
  return new Promise(res => {
    if (pc.iceGatheringState === 'complete') return res();
    const t = setTimeout(res, 2000);
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
  });
}

export class FriendLink {
  constructor(isHost) {
    this.isHost = isHost; this.open = false; this.closed = false; this.handlers = []; this.remote = null; this.lastState = 0; this.buf = [];
    this.pc = new RTCPeerConnection({ iceServers: ICE });
    this.pc.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(this.pc.connectionState)) this.lost(); if (this.pc.connectionState === 'disconnected') setTimeout(() => { if (this.pc.connectionState !== 'connected') this.lost(); }, 5000); });
  }
  on(fn) { this.handlers.push(fn); }
  emit(m) { for (const h of this.handlers) h(m); }
  lost() { if (this.closed) return; this.closed = true; this.open = false; this.emit({ t: '_lost' }); try { this.pc.close(); } catch { /* already closed */ } }
  close() { if (this.closed) return; if (this.open) this.send({ t: 'bye' }); this.closed = true; this.open = false; const pc = this.pc; setTimeout(() => { try { pc.close(); } catch { /* ignore */ } }, 150); }

  wire(ch) {
    if (ch.label === 'state') this.sch = ch; else this.ch = ch;
    ch.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (!m || typeof m !== 'object') return;
      if (m.t === 's') this.gotState(m); else if (m.t === 'bye') this.lost(); else this.emit(m);
    };
    ch.onopen = () => { if (this.ch && this.ch.readyState === 'open' && this.sch && this.sch.readyState === 'open' && !this.open) { this.open = true; this.emit({ t: '_open' }); } };
    ch.onclose = () => this.lost();
  }
  send(m) { if (this.open && this.ch.readyState === 'open') this.ch.send(JSON.stringify(m)); }

  // host: returns the room code, then waits for the friend
  async host(onCode) {
    this.wire(this.pc.createDataChannel('game'));
    this.wire(this.pc.createDataChannel('state', { ordered: false, maxRetransmits: 0 }));
    await this.pc.setLocalDescription(await this.pc.createOffer());
    await gathered(this.pc);
    const { code, key } = await api('POST', 'rooms', { offer: this.pc.localDescription.sdp });
    onCode(code);
    const end = Date.now() + 5 * 60 * 1000;
    while (!this.closed && Date.now() < end) {
      await sleep(2000);
      if (this.closed) return;
      let r; try { r = await api('GET', `rooms/${code}/answer?key=${key}`); } catch (e) { if (e.status === 404) break; continue; }
      if (r.answer) { await this.pc.setRemoteDescription({ type: 'answer', sdp: r.answer }); return; }
    }
    if (!this.closed) throw new Error('Nobody joined in time. Make a new code.');
  }
  async join(code) {
    this.pc.ondatachannel = e => this.wire(e.channel);
    const { offer } = await api('GET', 'rooms/' + code);
    await this.pc.setRemoteDescription({ type: 'offer', sdp: offer });
    await this.pc.setLocalDescription(await this.pc.createAnswer());
    await gathered(this.pc);
    await api('POST', `rooms/${code}/answer`, { answer: this.pc.localDescription.sdp });
  }

  // ---------------------------------------------------------------- live state
  sendState(f) {
    if (!this.open || this.sch.readyState !== 'open') return;
    const r = v => Math.round(v * 1000) / 1000, h = f.held();
    if (this.wasDead && !f.dead) this.send({ t: 'alive' });
    this.wasDead = f.dead;
    this.sch.send(JSON.stringify({ t: 's', n: ++this.lastState, p: [r(f.pos.x), r(f.pos.y), r(f.pos.z)], v: [r(f.vel.x), r(f.vel.y), r(f.vel.z)], a: [r(f.yaw), r(f.pitch)], hp: r(f.hp), ab: r(f.absorb), h: h && h.n > 0 ? h.id : null, u: f.useKind, ut: f.useT, sw: f.swingT, at: f.atkT, fl: (f.onGround ? 1 : 0) | (f.sneaking ? 2 : 0) | (f.sprinting ? 4 : 0) | (f.hurtT > 8 ? 8 : 0), sp: f.speedT, sc: f.shieldCd }));
  }
  gotState(m) { if (!Array.isArray(m.p) || !(m.n > (this.seenN || 0))) return; this.seenN = m.n; this.latest = m; this.age = 0; }
  tickRemote(f) {
    const m = this.latest; if (!m) return;
    this.age = (this.age || 0) + 1;
    const ahead = Math.min(this.age, 3), tx = m.p[0] + m.v[0] * ahead * 0.6, ty = m.p[1] + (m.fl & 1 ? 0 : m.v[1] * ahead * 0.5), tz = m.p[2] + m.v[2] * ahead * 0.6;
    const far = Math.hypot(tx - f.pos.x, ty - f.pos.y, tz - f.pos.z) > 5, k = far ? 1 : 0.55;
    f.pos.x += (tx - f.pos.x) * k; f.pos.y += (ty - f.pos.y) * k; f.pos.z += (tz - f.pos.z) * k;
    if (far) { f.prev.x = f.pos.x; f.prev.y = f.pos.y; f.prev.z = f.pos.z; }
    f.vel.x = m.v[0]; f.vel.y = m.v[1]; f.vel.z = m.v[2];
    let d = m.a[0] - f.yaw; while (d > Math.PI) d -= 6.283185; while (d < -Math.PI) d += 6.283185;
    f.yaw += d * 0.7; f.pitch += (m.a[1] - f.pitch) * 0.7;
    f.hp = m.hp; f.absorb = m.ab; f.netHeld = m.h; f.useKind = m.u || null; f.useT = m.ut || 0; f.atkT = m.at || 0;
    if (m.sw < f.swingT - 1) f.swingT = m.sw;
    f.onGround = !!(m.fl & 1); f.sneaking = !!(m.fl & 2); f.sprinting = !!(m.fl & 4); if (m.fl & 8) f.hurtT = Math.max(f.hurtT, 8);
    f.speedT = m.sp || 0; f.shieldCd = m.sc || 0;
  }
}
