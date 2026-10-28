import * as THREE from 'three';
import { feature } from 'topojson-client';
import topo from 'world-atlas/land-110m.json';
(function () {
    if (customElements.get('vn-universe'))
        return;
    const ACC = [0.86, 0.93, 1.0], INK = [1, 1, 1], CY = [0.486, 0.706, 0.937];
    const R = 10, K = 0.17, LON0 = 46, LAT0 = 25, D2R = Math.PI / 180;
    const MONO = "'Geist Mono', ui-monospace, monospace", DISP = "'Geist', 'Helvetica Neue', sans-serif";
    const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    const sph = (lat, lon, r) => { r = r || R; const a = lat * D2R, b = lon * D2R; return [r * Math.cos(a) * Math.sin(b), r * Math.sin(a), r * Math.cos(a) * Math.cos(b)]; };
    const flat = (lat, lon, h) => { let d = lon - LON0; if (d > 180)
        d -= 360; if (d < -180)
        d += 360; return [d * K, (lat - LAT0) * K, h || 0]; };
    function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
    const money = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(1).replace('.0', '') + 'M' : '$' + Math.round(v / 1e3) + 'K';
    const CITIES = [['Riyadh', 24.71, 46.68, 9], ['Jeddah', 21.49, 39.19, 5], ['Dammam', 26.43, 50.1, 3], ['Dubai', 25.2, 55.27, 8], ['Abu Dhabi', 24.45, 54.38, 4], ['Doha', 25.29, 51.53, 4], ['Manama', 26.23, 50.59, 3], ['Kuwait City', 29.38, 47.99, 3], ['Muscat', 23.59, 58.41, 3], ['Cairo', 30.04, 31.24, 7], ['Amman', 31.95, 35.93, 4], ['Beirut', 33.89, 35.5, 2], ['Casablanca', 33.57, -7.59, 3], ['Tunis', 36.81, 10.18, 2], ['Istanbul', 41.01, 28.98, 2], ['Karachi', 24.86, 67.0, 2], ['Nairobi', -1.29, 36.82, 2], ['Lagos', 6.52, 3.38, 2]];
    const NAMED = [['Qafla', 'Riyadh', 'Logistics', 'Seed', 1.2e6], ['Nawa Health', 'Dubai', 'Health', 'Series A', 4.5e6], ['Mirsal Energy', 'Amman', 'Energy', 'Seed', 2e6], ['Tahseel', 'Jeddah', 'Fintech', 'Seed', 1.8e6], ['Falak Edu', 'Doha', 'Education', 'Seed', 9e5], ['Bayt Grid', 'Manama', 'Proptech', 'Growth', 3.2e6], ['Sahm Ledger', 'Cairo', 'Fintech', 'Pre-seed', 4e5], ['Wasel Cold Chain', 'Casablanca', 'Logistics', 'Seed', 1.1e6], ['Darb Mobility', 'Abu Dhabi', 'Energy', 'Series A', 6e6], ['Raqim', 'Muscat', 'Fintech', 'Pre-seed', 3.5e5], ['Shifa Labs', 'Riyadh', 'Health', 'Seed', 1.5e6], ['Manzil', 'Cairo', 'Proptech', 'Series A', 5e6], ['Sanad Pay', 'Kuwait City', 'Fintech', 'Series A', 3.8e6]];
    const INVESTORS = [['Meridian Gulf Partners', 25.2, 55.27, 'Fund', 'Logistics, Fintech', 5e5, 3e6], ['Nakheel Angels', 24.8, 46.5, 'Syndicate'], ['Sadeem Ventures', 25.05, 55.1, 'Fund'], ['Wadi Capital', 24.45, 54.38, 'Fund'], ['Haddad Family Office', 29.38, 47.99, 'Family office'], ['Corniche Syndicate', 25.29, 51.53, 'Syndicate'], ['Thames & Gulf', 51.51, -0.13, 'Fund'], ['Harbor Point Capital', 40.71, -74.0, 'Fund'], ['Straits Growth', 1.35, 103.82, 'Fund'], ['Kowloon Bridge', 22.32, 114.17, 'Fund'], ['Rive Droite Partners', 48.86, 2.35, 'Fund'], ['Limmat Capital', 47.37, 8.54, 'Family office'], ['Mission Bay Ventures', 37.77, -122.42, 'Fund'], ['Malabar Fund', 19.08, 72.88, 'Fund'], ['Nile Angels', 30.04, 31.24, 'Syndicate'], ['Najd Holdings', 24.6, 46.9, 'Family office']];
    const LABELS = [['Riyadh', 24.71, 46.68], ['Jeddah', 21.49, 39.19], ['Dubai', 25.2, 55.27], ['Cairo', 30.04, 31.24], ['Amman', 31.95, 35.93], ['Casablanca', 33.57, -7.59], ['Istanbul', 41.01, 28.98], ['London', 51.51, -0.13], ['New York', 40.71, -74.0], ['Singapore', 1.35, 103.82], ['Hong Kong', 22.32, 114.17], ['Mumbai', 19.08, 72.88], ['Zurich', 47.37, 8.54], ['Nairobi', -1.29, 36.82], ['Lagos', 6.52, 3.38]];
    const IND = ['Logistics', 'Health', 'Fintech', 'Energy', 'Education', 'Proptech'], STAGES = ['Pre-seed', 'Seed', 'Series A', 'Growth'];
    const polys = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    async function landMask() {
        try {
            const land = feature(topo, topo.objects.land);
            const W = 1440, H = 720, c = document.createElement('canvas');
            c.width = W;
            c.height = H;
            const g = c.getContext('2d');
            g.fillStyle = '#fff';
            g.beginPath();
            const all = land.type === 'FeatureCollection' ? land.features.flatMap(f => polys(f.geometry)) : polys(land.geometry || land);
            for (const poly of all)
                for (const ring of poly) {
                    ring.forEach(([lo, la], i) => { const x = (lo + 180) / 360 * W, y = (90 - la) / 180 * H; if (i)
                        g.lineTo(x, y);
                    else
                        g.moveTo(x, y); });
                    g.closePath();
                }
            g.fill('evenodd');
            const d = g.getImageData(0, 0, W, H).data;
            return (lat, lon) => { const x = Math.min(W - 1, Math.max(0, Math.floor((lon + 180) / 360 * W))), y = Math.min(H - 1, Math.max(0, Math.floor((90 - lat) / 180 * H))); return d[(y * W + x) * 4] > 128; };
        }
        catch (e) {
            console.warn('vn-universe: land data unavailable', e);
            return null;
        }
    }
    class VnUniverse extends HTMLElement {
        connectedCallback() {
            if (this._booted)
                return;
            this._booted = true;
            Object.assign(this.style, { display: 'block', overflow: 'hidden' });
            if (!this.style.width)
                this.style.width = '100%';
            if (!this.style.height)
                this.style.height = '100%';
            if (getComputedStyle(this).position === 'static')
                this.style.position = 'relative';
            this._io = new IntersectionObserver(([e]) => { this._off = !e.isIntersecting; this._wake?.(); });
            this._io.observe(this);
            this.boot().catch(e => console.warn('vn-universe', e));
        }
        disconnectedCallback() {
            this._dead = true;
            cancelAnimationFrame(this._raf);
            this._raf = 0;
            this._ro?.disconnect();
            this._io?.disconnect();
            window.removeEventListener('mousemove', this._mm);
            window.removeEventListener('scroll', this._wake);
            document.removeEventListener('visibilitychange', this._wake);
            this._scene?.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); });
            if (this._rn) {
                this._rn.dispose();
                this._rn.forceContextLoss();
                this._rn.domElement.remove();
            }
        }
        async boot() {
            const [T, mask] = await Promise.all([THREE, landMask()]);
            if (this._dead)
                return;
            const mode = this.getAttribute('mode') || 'journey';
            const atlas = this.getAttribute('variant') === 'atlas';
            const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const calm = this.hasAttribute('calm') && this.getAttribute('calm') !== 'false';
            const intro = this.hasAttribute('intro') && !reduce;
            const Rn = new T.WebGLRenderer({ antialias: true, alpha: true });
            Rn.setPixelRatio(Math.min(devicePixelRatio, 1.5));
            Rn.setClearColor(0, 0);
            Object.assign(Rn.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block' });
            this.appendChild(Rn.domElement);
            const ov = document.createElement('div');
            Object.assign(ov.style, { position: 'absolute', inset: '0', pointerEvents: 'none', fontFamily: MONO });
            this.appendChild(ov);
            const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 400);
            this._rn = Rn;
            this._scene = scene;
            const outer = new T.Group(), inner = new T.Group();
            outer.rotation.order = 'XYZ';
            outer.add(inner);
            scene.add(outer);
            const r = rng(11);
            const lp = [], lf = [], lr = [];
            if (mask) {
                for (let lat = -56; lat <= 78; lat += 0.85) {
                    const n = Math.max(1, Math.round(360 * Math.cos(lat * D2R) / 0.85));
                    for (let k = 0; k < n; k++) {
                        const lon = -180 + (k + .5) * 360 / n;
                        if (!mask(lat, lon))
                            continue;
                        lp.push(...sph(lat, lon));
                        lf.push(...flat(lat, lon));
                        lr.push(r());
                    }
                }
            }
            else {
                const N = 7000, ga = Math.PI * (3 - Math.sqrt(5));
                for (let i = 0; i < N; i++) {
                    const y = 1 - 2 * (i + .5) / N, lat = Math.asin(y) / D2R, lon = ((i * ga / D2R) % 360) - 180;
                    lp.push(...sph(lat, lon));
                    lf.push(...flat(lat, lon));
                    lr.push(r() * .5);
                }
            }
            const shared = { uMorph: { value: 0 }, uScale: { value: 400 }, uFade: { value: 1 }, uDim: { value: 0 }, uIntro: { value: 1 } };
            const lgeo = new T.BufferGeometry();
            lgeo.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
            lgeo.setAttribute('aFlat', new T.Float32BufferAttribute(lf, 3));
            lgeo.setAttribute('aRnd', new T.Float32BufferAttribute(lr, 1));
            const lmat = new T.ShaderMaterial({
                transparent: true, depthWrite: false,
                uniforms: Object.assign({ uFocusDir: { value: new T.Vector3(...sph(24.71, 46.68, 1)) }, uFocusAmt: { value: 0 }, uCol: { value: new T.Color(...INK) }, uCol2: { value: new T.Color(...CY) } }, shared),
                vertexShader: `attribute vec3 aFlat;attribute float aRnd;uniform float uMorph,uScale,uDim,uFocusAmt,uFade,uIntro;uniform vec3 uFocusDir;varying float vA;varying float vF;varying float vL;
          void main(){float k=clamp((uIntro-aRnd*.3)/.7,0.,1.);k=1.-pow(1.-k,4.);vec3 p=mix(position*(1.+(1.-k)*(.35+aRnd*.4)),aFlat,uMorph);vec4 wp=modelMatrix*vec4(p,1.);vec3 n=normalize(mat3(modelMatrix)*position);vec3 wc=(modelMatrix*vec4(position,1.)).xyz;
          float facing=dot(n,normalize(cameraPosition-wc));float back=mix(smoothstep(-.02,.42,facing),1.,uMorph);
          float f=smoothstep(.972,.999,dot(normalize(position),uFocusDir))*uFocusAmt;vec4 mv=viewMatrix*wp;
          gl_PointSize=clamp(.075*(1.+f*.6)*uScale/-mv.z,1.,4.6);gl_Position=projectionMatrix*mv;
          float lit=mix(.55+.45*clamp(dot(n,normalize(vec3(.55,.5,.35))),0.,1.),1.,uMorph);
          vA=k*uFade*back*((.26+.42*aRnd)*lit*(1.-uDim*.62)+f*.55);vF=f;vL=mix(1.-smoothstep(.1,.75,facing),0.,uMorph);}`,
                fragmentShader: `uniform vec3 uCol,uCol2;varying float vA;varying float vF;varying float vL;void main(){float d=length(gl_PointCoord-.5);vec3 c=mix(uCol,uCol2,max(vF*.8,vL*.85));gl_FragColor=vec4(c,smoothstep(.5,.24,d)*vA);}`
            });
            inner.add(new T.Points(lgeo, lmat));
            const gp = [], gf = [], gs = [];
            const gseg = (a1, o1, a2, o2) => { const f1 = flat(a1, o1), f2 = flat(a2, o2), skip = Math.abs(f1[0] - f2[0]) > 5 ? 1 : 0; gp.push(...sph(a1, o1, R * 1.001), ...sph(a2, o2, R * 1.001)); gf.push(...f1, ...f2); gs.push(skip, skip); };
            for (let lon = -180; lon < 180; lon += 15)
                for (let lat = -75; lat < 75; lat += 2.5)
                    gseg(lat, lon, lat + 2.5, lon);
            for (let lat = -60; lat <= 75; lat += 15)
                for (let lon = -180; lon < 180; lon += 3)
                    gseg(lat, lon, lat, lon + 3);
            const ggeo = new T.BufferGeometry();
            ggeo.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
            ggeo.setAttribute('aFlat', new T.Float32BufferAttribute(gf, 3));
            ggeo.setAttribute('aSkip', new T.Float32BufferAttribute(gs, 1));
            const gmat = new T.ShaderMaterial({
                transparent: true, depthWrite: false, uniforms: shared,
                vertexShader: `attribute vec3 aFlat;attribute float aSkip;uniform float uMorph,uFade,uDim;varying float vA;
          void main(){vec3 p=mix(position,aFlat,uMorph);vec4 wp=modelMatrix*vec4(p,1.);vec3 n=normalize(mat3(modelMatrix)*position);vec3 wc=(modelMatrix*vec4(position,1.)).xyz;
          float facing=dot(n,normalize(cameraPosition-wc));float back=mix(smoothstep(0.,.5,facing),1.,uMorph);gl_Position=projectionMatrix*viewMatrix*wp;
          vA=uFade*back*mix(1.,1.-aSkip,uMorph)*(.075+.035*uMorph)*(1.-uDim*.5);}`,
                fragmentShader: `varying float vA;void main(){gl_FragColor=vec4(.67,.82,.97,vA*1.1);}`
            });
            inner.add(new T.LineSegments(ggeo, gmat));
            const LV = 'vec3(.55,.5,.35)';
            const occ = new T.Mesh(new T.SphereGeometry(R * .994, 96, 72), new T.ShaderMaterial({ uniforms: shared,
                vertexShader: `varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vW=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*mv;}`,
                fragmentShader: `uniform float uFade;varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){float fr=1.-max(dot(vN,vV),0.);float l=clamp(dot(vW,normalize(${LV})),0.,1.);
          vec3 c=vec3(.027,.047,.086)+vec3(.04,.09,.17)*l*.8+vec3(.18,.42,.78)*pow(fr,3.2)*(.35+.9*l);gl_FragColor=vec4(c*uFade+vec3(.02,.03,.06)*(1.-uFade),1.);}` }));
            occ.renderOrder = -1;
            inner.add(occ);
            const atmo = new T.Mesh(new T.SphereGeometry(R * 1.13, 96, 72), new T.ShaderMaterial({ uniforms: shared, side: T.BackSide, transparent: true, depthWrite: false,
                vertexShader: `varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vW=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*mv;}`,
                fragmentShader: `uniform float uFade,uMorph;varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){float d=clamp(-dot(vN,vV),0.,1.);float g=pow(smoothstep(0.,.55,d),3.2);float l=.35+.65*clamp(dot(vW,normalize(${LV}))*.5+.5,0.,1.);
          gl_FragColor=vec4(vec3(.36,.62,.92),clamp(g*l*.8*uFade*(1.-uMorph),0.,1.));}` }));
            scene.add(atmo);
            const sp = [], sr = [];
            for (let k = 0; k < 1600; k++) {
                const u1 = r() * 2 - 1, th = r() * Math.PI * 2, rr = 140 + r() * 120, q = Math.sqrt(1 - u1 * u1);
                sp.push(rr * q * Math.cos(th), rr * u1, rr * q * Math.sin(th));
                sr.push(r());
            }
            const sgeo = new T.BufferGeometry();
            sgeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
            sgeo.setAttribute('aRnd', new T.Float32BufferAttribute(sr, 1));
            const uTime = { value: 0 };
            const smat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Object.assign({ uTime }, shared),
                vertexShader: `attribute float aRnd;uniform float uTime,uFade,uMorph;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=1.+aRnd*aRnd*2.2;gl_Position=projectionMatrix*mv;vA=(.18+.5*aRnd*aRnd)*(.65+.35*sin(uTime*(.6+aRnd*1.8)+aRnd*40.))*uFade*(1.-uMorph*.75);}`,
                fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.82,.9,1.,smoothstep(.5,.1,d)*vA);}` });
            const stars = new T.Points(sgeo, smat);
            scene.add(stars);
            const cp = [], cf = [], cw = [];
            CITIES.forEach(([, la, lo, wt]) => { cp.push(...sph(la, lo, R * 1.003)); cf.push(...flat(la, lo, .01)); cw.push(wt); });
            const cgeo = new T.BufferGeometry();
            cgeo.setAttribute('position', new T.Float32BufferAttribute(cp, 3));
            cgeo.setAttribute('aFlat', new T.Float32BufferAttribute(cf, 3));
            cgeo.setAttribute('aW', new T.Float32BufferAttribute(cw, 1));
            const cmat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Object.assign({ uTime }, shared),
                vertexShader: `attribute vec3 aFlat;attribute float aW;uniform float uMorph,uScale,uFade,uDim,uTime;varying float vA;void main(){vec3 p=mix(position,aFlat,uMorph);vec4 wp=modelMatrix*vec4(p,1.);vec3 n=normalize(mat3(modelMatrix)*position);float facing=dot(n,normalize(cameraPosition-wp.xyz));vec4 mv=viewMatrix*wp;
          gl_PointSize=clamp((.5+aW*.16)*uScale/-mv.z,2.,90.);gl_Position=projectionMatrix*mv;vA=uFade*mix(smoothstep(0.,.35,facing),1.,uMorph)*(.4+.12*sin(uTime*1.3+aW))*(1.-uDim*.55);}`,
                fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float g=exp(-d*d*5.)*.9+exp(-d*d*40.)*.6;gl_FragColor=vec4(vec3(.55,.75,.98),clamp(g*vA,0.,1.));}` });
            inner.add(new T.Points(cgeo, cmat));
            const orbits = new T.Group();
            scene.add(orbits);
            const orbitMats = [], orbitNodes = [];
            [[1.34, .42, .2], [1.58, -.28, 1.1]].forEach(([rad, tilt, rot]) => {
                const pts = [];
                for (let k = 0; k < 256; k++) {
                    const a = k / 256 * Math.PI * 2;
                    pts.push(new T.Vector3(Math.cos(a) * R * rad, 0, Math.sin(a) * R * rad));
                }
                const om = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .09, depthWrite: false });
                orbitMats.push(om);
                const o = new T.Group();
                o.rotation.set(tilt, rot, tilt * .4);
                o.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts), om));
                orbits.add(o);
                orbitNodes.push({ g: o, rad: rad * R, ph: r() * 6.28, sp: .05 + r() * .04 });
            });
            const onPos = new Float32Array(6), onGeo = new T.BufferGeometry();
            onGeo.setAttribute('position', new T.BufferAttribute(onPos, 3));
            const onMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: shared,
                vertexShader: `uniform float uScale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(.9*uScale/-mv.z,3.,16.);gl_Position=projectionMatrix*mv;}`,
                fragmentShader: `uniform float uFade,uMorph;void main(){float d=length(gl_PointCoord-.5)*2.;float g=exp(-d*d*9.)+exp(-d*d*60.);gl_FragColor=vec4(vec3(.85,.93,1.),clamp(g*uFade*(1.-uMorph),0.,1.));}` });
            scene.add(new T.Points(onGeo, onMat));
            const ripple = new T.Group();
            inner.add(ripple);
            const rpPts = [];
            for (let k = 0; k < 96; k++) {
                const a = k / 96 * Math.PI * 2;
                rpPts.push(new T.Vector3(Math.cos(a), Math.sin(a), 0));
            }
            const ripples = [0, 1, 2].map(() => { const m2 = new T.LineBasicMaterial({ color: new T.Color(...CY), transparent: true, opacity: 0, depthWrite: false }); const l = new T.LineLoop(new T.BufferGeometry().setFromPoints(rpPts), m2); ripple.add(l); return l; });
            const qN = new T.Vector3(...sph(24.71, 46.68, 1)), qQuat = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), qN), qIdent = new T.Quaternion();
            const S = [], I = [];
            const named = {};
            NAMED.forEach(n => { (named[n[1]] = named[n[1]] || []).push(n); });
            CITIES.forEach(([city, lat, lon, w]) => {
                for (let k = 0; k < w; k++) {
                    const nm = named[city] && named[city].shift();
                    const exact = nm && nm[0] === 'Qafla';
                    const la = exact ? lat : lat + (r() - .5) * 1.5, lo = exact ? lon : lon + (r() - .5) * 1.5;
                    const ask = nm ? nm[4] : [2.5e5, 4e5, 9e5, 1.2e6, 1.8e6, 2.5e6, 4.5e6][Math.floor(r() * 7)];
                    S.push({ lat: la, lon: lo, city, ask, name: nm ? nm[0] : 'VN-' + String(1000 + S.length * 37).slice(-4), ind: nm ? nm[2] : IND[Math.floor(r() * 6)], stage: nm ? nm[3] : STAGES[Math.floor(r() * 4)], named: !!nm });
                }
            });
            S.sort((a, b) => (b.name === 'Qafla') - (a.name === 'Qafla'));
            INVESTORS.forEach(([name, lat, lon, type, thesis, lo, hi], j) => {
                const jit = j === 0 ? 0 : .5;
                const l = lo || [1e5, 2.5e5, 5e5, 1e6][Math.floor(r() * 4)];
                I.push({ name, lat: lat + (r() - .5) * jit, lon: lon + (r() - .5) * jit, type, thesis: thesis || IND[Math.floor(r() * 6)] + ', ' + IND[Math.floor(r() * 6)], lo: l, hi: hi || l * (4 + Math.floor(r() * 6)) });
            });
            const NS = S.length, NI = I.length, NM = NS + NI, Q = 0, M = NS;
            const hgt = s => .28 + Math.sqrt(s.ask / 6e6) * 1.9;
            const base = [], tip = [];
            S.forEach(s => { const h = hgt(s); base.push({ s: sph(s.lat, s.lon), f: flat(s.lat, s.lon) }); tip.push({ s: sph(s.lat, s.lon, R + h), f: flat(s.lat, s.lon, h) }); });
            I.forEach(v => { base.push({ s: sph(v.lat, v.lon), f: flat(v.lat, v.lon) }); tip.push({ s: sph(v.lat, v.lon, R + .12), f: flat(v.lat, v.lon, .12) }); });
            const meta = S.map(s => Object.assign({ kind: 0 }, s)).concat(I.map(v => Object.assign({ kind: 1 }, v)));
            const mPos = new Float32Array(NM * 3), mSize = new Float32Array(NM), mA = new Float32Array(NM), mK = new Float32Array(NM), mC = new Float32Array(NM * 3);
            for (let i = 0; i < NM; i++) {
                mK[i] = i >= NS ? 1 : 0;
                mC.set(i >= NS ? CY : INK, i * 3);
            }
            const pVS = `attribute float size;attribute float alpha;attribute float kind;attribute vec3 color;uniform float uScale;varying vec3 vC;varying float vA;varying float vK;
        void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*uScale/-mv.z,2.,40.);gl_Position=projectionMatrix*mv;vC=color;vK=kind;vA=alpha;}`;
            const pFS = `uniform float uFade;varying vec3 vC;varying float vA;varying float vK;
        void main(){float d=length(gl_PointCoord-.5);float a=vK<.5?smoothstep(.5,.36,d):smoothstep(.5,.42,d)*smoothstep(.24,.32,d);gl_FragColor=vec4(vC,a*vA*uFade);}`;
            const pmat = new T.ShaderMaterial({ uniforms: shared, transparent: true, depthWrite: false, vertexShader: pVS, fragmentShader: pFS });
            const pFS2 = `uniform float uFade;varying vec3 vC;varying float vA;varying float vK;void main(){float d=length(gl_PointCoord-.5)*2.;float g=exp(-d*d*7.)*.8+exp(-d*d*50.);gl_FragColor=vec4(vC,clamp(g*vA*uFade,0.,1.));}`;
            const gmatP = new T.ShaderMaterial({ uniforms: shared, transparent: true, depthWrite: false, vertexShader: pVS, fragmentShader: pFS2 });
            const mgeo = new T.BufferGeometry();
            [['position', mPos, 3], ['size', mSize, 1], ['alpha', mA, 1], ['kind', mK, 1], ['color', mC, 3]].forEach(([n, a, s]) => mgeo.setAttribute(n, new T.BufferAttribute(a, s)));
            inner.add(new T.Points(mgeo, pmat));
            const stPos = new Float32Array(NS * 6), stCol = new Float32Array(NS * 8);
            const stgeo = new T.BufferGeometry();
            stgeo.setAttribute('position', new T.BufferAttribute(stPos, 3));
            stgeo.setAttribute('color', new T.BufferAttribute(stCol, 4));
            inner.add(new T.LineSegments(stgeo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })));
            const SEG = 40;
            const arcPts = (a, b) => {
                const A = new T.Vector3(...sph(meta[a].lat, meta[a].lon, 1)), B = new T.Vector3(...sph(meta[b].lat, meta[b].lon, 1));
                const ang = A.angleTo(B), sinA = Math.sin(ang) || 1, lift = .025 + .32 * ang / Math.PI;
                const fa = flat(meta[a].lat, meta[a].lon), fb = flat(meta[b].lat, meta[b].lon), fl = Math.hypot(fa[0] - fb[0], fa[1] - fb[1]);
                const s = new Float32Array((SEG + 1) * 3), f = new Float32Array((SEG + 1) * 3);
                for (let k = 0; k <= SEG; k++) {
                    const t = k / SEG, w1 = Math.sin((1 - t) * ang) / sinA, w2 = Math.sin(t * ang) / sinA, rad = R * (1 + lift * Math.sin(Math.PI * t)) + .05;
                    const x = A.x * w1 + B.x * w2, y = A.y * w1 + B.y * w2, z = A.z * w1 + B.z * w2, l = Math.hypot(x, y, z) || 1;
                    s.set([x / l * rad, y / l * rad, z / l * rad], k * 3);
                    f.set([lerp(fa[0], fb[0], t), lerp(fa[1], fb[1], t), .05 + Math.min(fl * .28, 5) * Math.sin(Math.PI * t)], k * 3);
                }
                return { a, b, s, f };
            };
            const edges = [];
            for (let j = 0; j < NI; j++) {
                const k = 3 + Math.floor(r() * 2), used = new Set();
                for (let q = 0; q < k; q++) {
                    let s = 1 + Math.floor(r() * (NS - 1));
                    if (used.has(s))
                        continue;
                    used.add(s);
                    edges.push(arcPts(NS + j, s));
                }
            }
            [6, 1, 15].forEach(j => edges.push(arcPts(NS + j, Q)));
            const focusArc = arcPts(M, Q);
            const E = edges.length;
            const ePos = new Float32Array(E * SEG * 6), eCol = new Float32Array(E * SEG * 8);
            const egeo = new T.BufferGeometry();
            egeo.setAttribute('position', new T.BufferAttribute(ePos, 3));
            egeo.setAttribute('color', new T.BufferAttribute(eCol, 4));
            inner.add(new T.LineSegments(egeo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })));
            const fPos = new Float32Array((SEG + 1) * 3), fgeo = new T.BufferGeometry();
            fgeo.setAttribute('position', new T.BufferAttribute(fPos, 3));
            const fmat = new T.LineBasicMaterial({ color: new T.Color(...ACC), transparent: true, opacity: 0, depthWrite: false });
            inner.add(new T.Line(fgeo, fmat));
            const PU = 22, pulses = [];
            for (let k = 0; k < PU; k++)
                pulses.push({ e: Math.floor(r() * E), t: r(), v: .12 + r() * .14 });
            const puN = PU + 3, puPos = new Float32Array(puN * 3), puSize = new Float32Array(puN).fill(.5), puA = new Float32Array(puN), puK = new Float32Array(puN), puC = new Float32Array(puN * 3);
            for (let k = 0; k < puN; k++)
                puC.set(ACC, k * 3);
            const pugeo = new T.BufferGeometry();
            [['position', puPos, 3], ['size', puSize, 1], ['alpha', puA, 1], ['kind', puK, 1], ['color', puC, 3]].forEach(([n, a, s]) => pugeo.setAttribute(n, new T.BufferAttribute(a, s)));
            inner.add(new T.Points(pugeo, gmatP));
            const ringPts = [];
            for (let k = 0; k < 256; k++) {
                const a = k / 256 * Math.PI * 2;
                ringPts.push(new T.Vector3(Math.cos(a), Math.sin(a), 0));
            }
            const ringMat = new T.LineBasicMaterial({ color: new T.Color(...CY), transparent: true, opacity: .2, depthWrite: false });
            const ring = new T.LineLoop(new T.BufferGeometry().setFromPoints(ringPts), ringMat);
            scene.add(ring);
            const tp = [];
            for (let k = 0; k < 144; k++) {
                const a = k / 144 * Math.PI * 2, l = k % 12 === 0 ? 1.075 : k % 3 === 0 ? 1.05 : 1.04;
                tp.push(Math.cos(a) * 1.032, Math.sin(a) * 1.032, 0, Math.cos(a) * l, Math.sin(a) * l, 0);
            }
            const tg = new T.BufferGeometry();
            tg.setAttribute('position', new T.Float32BufferAttribute(tp, 3));
            const tickMat = new T.LineBasicMaterial({ color: new T.Color(...INK), transparent: true, opacity: .16, depthWrite: false });
            const ticks = new T.LineSegments(tg, tickMat);
            scene.add(ticks);
            const el = (tag, css, ...kids) => { const e = document.createElement(tag); Object.assign(e.style, css); e.append(...kids); return e; };
            const br = () => document.createElement('br'), white = (...k) => el('span', { color: '#fff' }, ...k);
            const title = (t, css) => el('div', Object.assign({ fontFamily: DISP, color: '#fff' }, css), t);
            const mk = css => { const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: '0', top: '0', willChange: 'transform,opacity', opacity: '0' }, css); ov.appendChild(d); return d; };
            const labels = LABELS.map(([t, la, lo]) => { const d = mk({ fontFamily: DISP, fontSize: '11px', letterSpacing: '0', color: 'rgba(255,255,255,.64)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '7px' }); d.append(el('span', { width: '5px', height: '5px', borderRadius: '50%', background: '#fff', boxShadow: '0 0 0 3px rgba(124,180,239,.18),0 0 10px 2px rgba(124,180,239,.65)' }), t); return { d, s: sph(la, lo, R * 1.002), f: flat(la, lo) }; });
            const glass = { background: 'linear-gradient(180deg,rgba(255,255,255,.10) 0%,rgba(255,255,255,.04) 100%)', border: '1px solid rgba(255,255,255,.16)', borderRadius: '20px', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.14),0 10px 30px rgba(0,0,0,.35)', backdropFilter: 'blur(18px) saturate(140%)', WebkitBackdropFilter: 'blur(18px) saturate(140%)' };
            const cs = Object.assign({ fontFamily: DISP, fontSize: '12px', letterSpacing: '.02em', color: 'rgba(255,255,255,.64)', lineHeight: '1.7', whiteSpace: 'nowrap', padding: '14px 18px' }, glass);
            const cQ = mk(cs);
            const cardTitle = t => title(t, { fontWeight: '300', fontSize: '26px', letterSpacing: '-.03em', marginBottom: '6px' });
            const nodeDot = el('span', { display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#7CB4EF', boxShadow: '0 0 10px #7CB4EF', marginRight: '8px' });
            cQ.append(cardTitle('Qafla'), 'Logistics · Seed · Riyadh', br(), 'Seeking ', white('$1.2M'), ' · Equity', br(), white(nodeDot, 'Verified startup'));
            const cM = mk(cs);
            cM.append(cardTitle('Meridian Gulf Partners'), 'Investor · Fund · Dubai', br(), 'Thesis: Logistics, Fintech', br(), 'Ticket ', white('$500K–$3M'));
            const tip2 = mk(Object.assign({ fontFamily: DISP, fontSize: '10.5px', letterSpacing: '.06em', color: 'rgba(255,255,255,.64)', lineHeight: '1.7', whiteSpace: 'nowrap', padding: '12px 14px', transition: 'opacity .2s' }, glass, { borderRadius: '16px', background: 'rgba(14,20,32,.82)' }));
            const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: -1e4, py: -1e4 };
            this._mm = e => { const b = this.getBoundingClientRect(); mouse.px = e.clientX - b.left; mouse.py = e.clientY - b.top; mouse.x = clamp((mouse.px / b.width) * 2 - 1, -1.5, 1.5); mouse.y = clamp((mouse.py / b.height) * 2 - 1, -1.5, 1.5); };
            window.addEventListener('mousemove', this._mm, { passive: true });
            let W = 1, H = 1;
            const resize = () => { const b = this.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); Rn.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); shared.uScale.value = H * .55; };
            this._ro = new ResizeObserver(() => { resize(); this._wake(); });
            this._ro.observe(this);
            resize();
            const KEYS = [
                { t: -1, lon: 40, lat: 22, dist: 44, lx: -9.5, ly: .8, morph: 0, dim: 0, conn: 0, foc: 0, lab: .55 },
                { t: 0, lon: 38, lat: 24, dist: 42, lx: -6.5, ly: 0, morph: 0, dim: 0, conn: 0, foc: 0, lab: 1 },
                { t: .25, lon: 46.7, lat: 24.7, dist: 18.5, lx: -3.2, ly: 0, morph: 0, dim: .78, conn: 0, foc: 1, lab: .3 },
                { t: .5, lon: 51, lat: 25.2, dist: 17.8, lx: -3.6, ly: 0, morph: 0, dim: .72, conn: 1, foc: .6, lab: .3 },
                { t: .75, lon: 47, lat: 26, dist: 24, lx: 6.4, ly: 1.2, morph: 1, dim: .38, conn: 1, foc: .2, lab: .8 },
                { t: 1, lon: 47, lat: 26, dist: 30, lx: 9, ly: 1, morph: 1, dim: .88, conn: 1, foc: 0, lab: 0 }
            ];
            const sample = u => { let k = 0; while (k < KEYS.length - 2 && u > KEYS[k + 1].t)
                k++; const a = KEYS[k], b = KEYS[k + 1], f = sm(0, 1, (u - a.t) / (b.t - a.t)), o = {}; for (const key in a)
                o[key] = lerp(a[key], b[key], f); return o; };
            const v = new T.Vector3(), w = new T.Vector3(), tmp = new T.Vector3(), cdir = new T.Vector3();
            const proj = (x, y, z) => { tmp.set(x, y, z).project(cam); return [(tmp.x * .5 + .5) * W, (-tmp.y * .5 + .5) * H, tmp.z]; };
            const toWorld = (p, out) => out.set(p[0], p[1], p[2]).applyMatrix4(inner.matrixWorld);
            const facingOf = (sp, m) => { w.set(sp[0], sp[1], sp[2]).applyMatrix4(inner.matrixWorld); const n = tmp.set(sp[0], sp[1], sp[2]).applyMatrix3(new T.Matrix3().setFromMatrix4(inner.matrixWorld)).normalize(); const f = n.dot(cdir.copy(cam.position).sub(w).normalize()); return lerp(sm(.08, .35, f), 1, m); };
            const lerp3 = (a, b, t, out, o) => { out[o] = lerp(a[0], b[0], t); out[o + 1] = lerp(a[1], b[1], t); out[o + 2] = lerp(a[2], b[2], t); };
            const trackSel = this.getAttribute('track');
            let trEl = null;
            const tracked = () => trEl?.isConnected ? trEl : (trEl = trackSel && document.querySelector(trackSel));
            const clock = new T.Clock();
            let cur = null, hover = -1, t0 = -1;
            const loop = () => {
                this._raf = 0;
                if (this._off || document.hidden)
                    return;
                const dt = Math.min(clock.getDelta(), .05), time = clock.elapsedTime;
                let u = .25, p = .25, fade = 1;
                const focusMode = mode === 'focus';
                if (!focusMode) {
                    const tr = tracked();
                    if (tr) {
                        const b = tr.getBoundingClientRect(), vh = innerHeight;
                        if (b.top > 0) {
                            u = -clamp(b.top / vh, 0, 1);
                            p = 0;
                        }
                        else {
                            p = clamp(-b.top / Math.max(1, b.height - vh), 0, 1);
                            u = p;
                        }
                        fade = clamp(b.bottom / vh - .15, 0, 1);
                    }
                    else {
                        u = -1;
                        p = 0;
                    }
                    const fp = this.getAttribute('progress');
                    if (fp !== null && fp !== '') {
                        u = +fp;
                        p = Math.max(0, u);
                        fade = 1;
                    }
                }
                if (fade === 0 && shared.uFade.value === 0)
                    return;
                if (intro && t0 < 0)
                    t0 = time;
                const ip = intro ? clamp((time - t0) / 1.4, 0, 1) : 1, ie = 1 - Math.pow(1 - ip, 4);
                shared.uIntro.value = ip;
                fade *= sm(0, .45, ip);
                let tg;
                if (focusMode)
                    tg = { lon: 46.7 + (reduce ? 0 : Math.sin(time * .08) * 7), lat: 23.5, dist: 23, lx: -1.2, ly: 0, morph: 0, dim: .55, conn: 1, foc: 1, lab: .7 };
                else {
                    tg = sample(u);
                    if (!reduce && !calm)
                        tg.lon += Math.sin(time * .055) * 20 * clamp(-u, 0, 1);
                }
                if (atlas) {
                    tg.morph = 1;
                    tg.dist *= .82;
                }
                if (!cur)
                    cur = Object.assign({}, tg);
                for (const k in tg)
                    cur[k] = lerp(cur[k], tg[k], k === 'conn' ? .045 : .06);
                const m = cur.morph, dim = cur.dim, conn = cur.conn, deal = focusMode ? 0 : sm(.86, 1, p);
                shared.uMorph.value = m;
                shared.uDim.value = dim;
                shared.uFade.value = fade;
                lmat.uniforms.uFocusAmt.value = cur.foc;
                occ.visible = m < .03;
                mouse.sx = lerp(mouse.sx, calm ? 0 : mouse.x, .04);
                mouse.sy = lerp(mouse.sy, calm ? 0 : mouse.y, .04);
                outer.rotation.set(lerp(cur.lat * D2R, -0.95, m) + mouse.sy * .07, lerp(-cur.lon * D2R, 0, m) + mouse.sx * .1 * (1 - m * .6), 0);
                const ff = flat(cur.lat, cur.lon);
                inner.position.set(-ff[0] * m, -ff[1] * m, 0);
                cam.position.set(cur.lx, cur.ly, cur.dist * (1 + .15 * (1 - ie)));
                cam.lookAt(cur.lx, cur.ly, 0);
                scene.updateMatrixWorld();
                cam.updateMatrixWorld();
                for (let i = 0; i < NM; i++)
                    lerp3(tip[i].s, tip[i].f, m, mPos, i * 3);
                let best = -1, bd = 16 * 16;
                if (focusMode || u < .1)
                    for (let i = 0; i < NM; i++) {
                        toWorld([mPos[i * 3], mPos[i * 3 + 1], mPos[i * 3 + 2]], v);
                        if (m < .5 && facingOf(base[i].s, m) < .5)
                            continue;
                        const s = proj(v.x, v.y, v.z);
                        if (s[2] > 1)
                            continue;
                        const dx = s[0] - mouse.px, dy = s[1] - mouse.py, d = dx * dx + dy * dy;
                        if (d < bd) {
                            bd = d;
                            best = i;
                        }
                    }
                if (best !== hover) {
                    hover = best;
                    if (hover >= 0) {
                        const q = meta[hover], name = title(q.name, { fontWeight: '400', fontSize: '18px', letterSpacing: '-.02em' });
                        if (q.kind === 0)
                            tip2.replaceChildren(name, `${q.ind} · ${q.stage} · ${q.city}`, br(), 'Seeking ', white(money(q.ask)));
                        else
                            tip2.replaceChildren(name, el('span', { color: '#7CB4EF' }, 'Investor'), ` · ${q.type}`, br(), `Thesis: ${q.thesis}`, br(), `Ticket ${money(q.lo)}–${money(q.hi)}`);
                    }
                }
                const hs = new Set();
                if (hover >= 0)
                    edges.forEach(e => { if (e.a === hover || e.b === hover) {
                        hs.add(e.a);
                        hs.add(e.b);
                    } });
                for (let i = 0; i < NM; i++) {
                    const inv = i >= NS, isF = i === Q || i === M;
                    let a = inv ? .95 : (meta[i].named ? .95 : .7), s = inv ? .46 : (meta[i].named ? .2 : .15);
                    if (!isF)
                        a *= (1 - .82 * dim) * (1 - .8 * deal);
                    if (i === Q) {
                        a = 1;
                        s *= 1 + 1.1 * cur.foc;
                    }
                    if (i === M) {
                        a = Math.max(.35, conn, 1 - dim);
                        s *= 1 + .4 * conn;
                    }
                    if (hs.has(i))
                        a = Math.max(a, .95);
                    if (i === hover)
                        s *= 1.8;
                    mSize[i] = s;
                    mA[i] = a;
                    const C = inv ? CY : INK, t = i === M ? conn * .85 : 0;
                    mC[i * 3] = lerp(C[0], ACC[0], t);
                    mC[i * 3 + 1] = lerp(C[1], ACC[1], t);
                    mC[i * 3 + 2] = lerp(C[2], ACC[2], t);
                    if (!inv) {
                        lerp3(base[i].s, base[i].f, m, stPos, i * 6);
                        stPos.set(mPos.subarray(i * 3, i * 3 + 3), i * 6 + 3);
                        const sa = a * (i === Q ? .9 : .55) * fade;
                        stCol.set([INK[0], INK[1], INK[2], sa * .25, INK[0], INK[1], INK[2], sa], i * 8);
                    }
                }
                mgeo.attributes.position.needsUpdate = mgeo.attributes.size.needsUpdate = mgeo.attributes.alpha.needsUpdate = mgeo.attributes.color.needsUpdate = true;
                stgeo.attributes.position.needsUpdate = stgeo.attributes.color.needsUpdate = true;
                const eA = .16 * (1 - dim * .85) * fade * (1 - deal);
                for (let k = 0; k < E; k++) {
                    const e = edges[k], al = (hover >= 0 && (e.a === hover || e.b === hover)) ? .7 * fade : eA;
                    for (let j = 0; j < SEG; j++) {
                        const o = (k * SEG + j) * 6;
                        lerp3(e.s.subarray(j * 3), e.f.subarray(j * 3), m, ePos, o);
                        lerp3(e.s.subarray(j * 3 + 3), e.f.subarray(j * 3 + 3), m, ePos, o + 3);
                        const t0 = j / SEG, fa = al * (.35 + .65 * Math.sin(Math.PI * t0));
                        eCol.set([CY[0], CY[1], CY[2], fa, CY[0], CY[1], CY[2], fa], (k * SEG + j) * 8);
                    }
                }
                egeo.attributes.position.needsUpdate = egeo.attributes.color.needsUpdate = true;
                for (let j = 0; j <= SEG; j++)
                    lerp3(focusArc.s.subarray(j * 3), focusArc.f.subarray(j * 3), m, fPos, j * 3);
                fgeo.attributes.position.needsUpdate = true;
                fgeo.setDrawRange(0, Math.round((SEG + 1) * clamp(conn * 1.15, 0, 1)));
                fmat.opacity = conn * fade;
                const pA = (1 - dim * .82) * fade * (1 - deal) * (calm ? .55 : 1);
                const at = (arc, t, out, o) => { const x = t * SEG, j = Math.min(SEG - 1, Math.floor(x)), f = x - j; for (let d = 0; d < 3; d++) {
                    const s0 = lerp(arc.s[j * 3 + d], arc.s[j * 3 + 3 + d], f), f0 = lerp(arc.f[j * 3 + d], arc.f[j * 3 + 3 + d], f);
                    out[o + d] = lerp(s0, f0, m);
                } };
                pulses.forEach((pl, k) => { if (!reduce) {
                    pl.t += pl.v * dt * (calm ? .4 : 1);
                    if (pl.t > 1) {
                        pl.t = 0;
                        pl.e = Math.floor(Math.random() * E);
                    }
                } at(edges[pl.e], pl.t, puPos, k * 3); puA[k] = pA * Math.sin(pl.t * Math.PI); });
                for (let k = 0; k < 3; k++) {
                    const t = (time * (calm ? .08 : .18) + k / 3) % 1;
                    at(focusArc, t * clamp(conn * 1.15, 0, 1), puPos, (PU + k) * 3);
                    puA[PU + k] = conn * fade * Math.sin(t * Math.PI);
                    puSize[PU + k] = .75;
                }
                pugeo.attributes.position.needsUpdate = pugeo.attributes.alpha.needsUpdate = pugeo.attributes.size.needsUpdate = true;
                const d = cam.position.length(), dir = cdir.copy(cam.position).normalize();
                const rs = R * Math.sqrt(Math.max(0, 1 - R * R / (d * d)));
                ring.position.copy(dir).multiplyScalar(R * R / d);
                ring.scale.setScalar(rs);
                ring.lookAt(cam.position);
                ticks.position.copy(ring.position);
                ticks.scale.setScalar(rs);
                ticks.lookAt(cam.position);
                ticks.rotateZ(outer.rotation.y);
                ringMat.opacity = .22 * (1 - m) * fade;
                tickMat.opacity = .16 * (1 - m) * fade * (1 - dim * .5);
                ring.visible = ticks.visible = m < .98;
                const lA = cur.lab * fade * (1 - deal);
                labels.forEach(L => {
                    const pp = [lerp(L.s[0], L.f[0], m), lerp(L.s[1], L.f[1], m), lerp(L.s[2], L.f[2], m)];
                    toWorld(pp, v);
                    const s = proj(v.x, v.y, v.z), fc = facingOf(L.s, m);
                    L.d.style.transform = `translate(${s[0] + 6}px,${s[1] - 6}px)`;
                    L.d.style.opacity = s[2] < 1 ? (lA * fc).toFixed(3) : 0;
                });
                const place = (el, i, op, dx, dy) => { toWorld([mPos[i * 3], mPos[i * 3 + 1], mPos[i * 3 + 2]], v); const s = proj(v.x, v.y, v.z); const ew = el.offsetWidth || 260, eh = el.offsetHeight || 120; let x = s[0] + dx, y = s[1] + dy; if (x + ew > W - 24)
                    x = s[0] - ew - dx; x = clamp(x, 24, Math.max(24, W - ew - 24)); y = clamp(y, 96, Math.max(96, H - eh - 24)); el.style.transform = `translate(${x}px,${y}px)`; el.style.opacity = s[2] < 1 ? op.toFixed(3) : 0; };
                place(cQ, Q, focusMode ? 0 : sm(.12, .2, p) * (1 - sm(.6, .68, p)) * fade, 24, -26);
                place(cM, M, focusMode ? 0 : sm(.4, .48, p) * (1 - sm(.6, .68, p)) * fade, 24, -44);
                if (hover >= 0) {
                    tip2.style.transform = `translate(${mouse.px + 18}px,${mouse.py + 14}px)`;
                    tip2.style.opacity = 1;
                }
                else
                    tip2.style.opacity = 0;
                uTime.value = calm ? 0 : time;
                stars.rotation.y = (reduce ? 0 : time * .004) + mouse.sx * .05;
                stars.rotation.x = mouse.sy * .03;
                orbits.visible = !calm && m < .98;
                orbitMats.forEach(om => om.opacity = .07 * (1 - m) * fade * (1 - dim * .4));
                orbits.rotation.y = reduce ? 0 : time * .02;
                orbitNodes.forEach((o, k) => { const a = o.ph + (reduce ? 0 : time * o.sp); v.set(Math.cos(a) * o.rad, 0, Math.sin(a) * o.rad); o.g.localToWorld(v); onPos.set([v.x, v.y, v.z], k * 3); });
                if (calm)
                    onPos.fill(1e6);
                onGeo.attributes.position.needsUpdate = true;
                ripple.position.set(lerp(base[Q].s[0], base[Q].f[0], m), lerp(base[Q].s[1], base[Q].f[1], m), lerp(base[Q].s[2], base[Q].f[2], m));
                ripple.quaternion.slerpQuaternions(qQuat, qIdent, m);
                ripples.forEach((rl, k) => { const ph = ((reduce ? .5 : time * .45) + k / 3) % 1; rl.scale.setScalar(.15 + ph * 1.6); rl.material.opacity = calm ? 0 : (1 - ph) * .7 * Math.max(cur.foc, conn * .5) * fade; });
                Rn.render(scene, cam);
                this._raf = requestAnimationFrame(loop);
            };
            this._wake = () => { if (!this._raf && !this._dead)
                this._raf = requestAnimationFrame(loop); };
            window.addEventListener('scroll', this._wake, { passive: true });
            document.addEventListener('visibilitychange', this._wake);
            this._wake();
        }
    }
    customElements.define('vn-universe', VnUniverse);
})();
