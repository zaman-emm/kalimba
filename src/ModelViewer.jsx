/* eslint-disable react/no-unknown-property */
import { Suspense, useRef, useLayoutEffect, useEffect, useMemo, useState, Component } from 'react';
import { Canvas, useFrame, useThree, invalidate } from '@react-three/fiber';
import { OrbitControls, useGLTF, useProgress, Html } from '@react-three/drei';
import * as THREE from 'three';

const BG = '#ffc0c3';
const FG = '#1b9c51';
const NOTE_FG = '#ff5964';
const NOTE_NAMES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
// Standard 17-note C-major layout from the reference image, left → right.
const TINES = ['D6', 'B5', 'G5', 'E5', 'C5', 'A4', 'F4', 'D4', 'C4', 'E4', 'G4', 'B4', 'D5', 'F5', 'A5', 'C6', 'E6'];

const noteFreq = note => {
  const m = note.match(/^([A-G]#?)(\d)$/);
  if (!m) return 440;
  return 440 * Math.pow(2, (NOTE_NAMES[m[1]] + 12 * (+m[2] + 1) - 69) / 12);
};

let audioCtx = null;
const playPluck = freq => {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime;
    const out = audioCtx.createGain();
    out.gain.value = 0.55;
    out.connect(audioCtx.destination);

    [
      [1, 1.0, 1.6],
      [2.02, 0.35, 0.9],
      [5.4, 0.15, 0.35],
      [8.9, 0.08, 0.2]
    ].forEach(([mult, amp, dur]) => {
      const o = audioCtx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + dur + 0.05);
    });

    const len = Math.floor(audioCtx.sampleRate * 0.02);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = Math.min(freq * 4, 8000);
    const ng = audioCtx.createGain();
    ng.gain.value = 0.2;
    src.connect(bp).connect(ng).connect(out);
    src.start(t);
  } catch {
    /* audio unavailable */
  }
};

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="viewer-error">
          Couldn’t load the kalimba. Try refreshing.
        </div>
      );
    }
    return this.props.children;
  }
}

function Loader() {
  const { progress, active, errors } = useProgress();
  return (
    <Html center>
      <div className="viewer-loader">
        {errors?.length ? 'Hmm, something went wrong' : active ? `Loading ${Math.round(progress)}%` : 'Almost there…'}
        <span>first load can take a moment ✨</span>
      </div>
    </Html>
  );
}

function FloatingNote({ note, position }) {
  if (!note || !position) return null;
  return (
    <Html position={position} center style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
      <div className="floating-note" key={`${note}-${position.x.toFixed(3)}-${position.y.toFixed(3)}`}>
        ♪ {note}
      </div>
    </Html>
  );
}

function KalimbaModel({ url, onNotePlay }) {
  const group = useRef(null);
  const framed = useRef(false);
  const flashes = useRef([]);
  const { camera, scene, controls } = useThree();
  const gltf = useGLTF(url);
  const content = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const [span, setSpan] = useState(null);
  const [floatNote, setFloatNote] = useState(null);
  const noteSequence = useRef(0);

  useLayoutEffect(() => {
    if (!content || !group.current || framed.current) return;
    const g = group.current;

    content.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(content);
    if (box.isEmpty()) return;

    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const s = 0.85 / maxDim;

    content.position.set(-center.x * s, -center.y * s, -center.z * s);
    content.scale.setScalar(s);
    g.rotation.set(0.12, 0, 0);
    g.position.set(0, 0, 0);
    g.updateWorldMatrix(true, true);

    const invGroup = new THREE.Matrix4().copy(g.matrixWorld).invert();
    let bestBox = null;
    let bestWidth = 0;

    content.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = false;
      o.receiveShadow = false;
      if (o.geometry && !o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const matName = (mats[0]?.name || o.name || '').toLowerCase();
      const isMetal = matName.includes('chrome') || matName.includes('metal');
      o.userData.isTineSurface = isMetal;
      const flatMaterials = mats.map(() => new THREE.MeshBasicMaterial({
        color: isMetal ? '#147d42' : FG,
        side: THREE.DoubleSide,
        transparent: !isMetal,
        opacity: isMetal ? 1 : 0.24,
        depthWrite: isMetal,
      }));
      o.material = Array.isArray(o.material) ? flatMaterials : flatMaterials[0];
      if (!matName.includes('chrome') && !matName.includes('metal')) return;
      if (!o.geometry.boundingBox) return;
      const tmp = o.geometry.boundingBox
        .clone()
        .applyMatrix4(new THREE.Matrix4().multiplyMatrices(invGroup, o.matrixWorld));
      const sz = new THREE.Vector3();
      tmp.getSize(sz);
      const w = Math.max(sz.x, sz.z);
      if (w > bestWidth) {
        bestWidth = w;
        bestBox = tmp;
      }
    });

    if (bestBox) {
      const sz = new THREE.Vector3();
      bestBox.getSize(sz);
      setSpan({ box: bestBox, axis: sz.x >= sz.z ? 'x' : 'z' });
    } else {
      const localBox = new THREE.Box3().setFromObject(g).applyMatrix4(invGroup);
      const sz = new THREE.Vector3();
      localBox.getSize(sz);
      setSpan({ box: localBox, axis: sz.x >= sz.z ? 'x' : 'z' });
    }

    if (camera.isPerspectiveCamera) {
      const half = 0.75;
      const d = ((half * 0.75) / Math.tan((camera.fov * Math.PI) / 180 / 2)) * 1.35;
      camera.position.set(0, 0.08, d);
      camera.near = 0.05;
      camera.far = 100;
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      if (controls) {
        controls.target.set(0, 0, 0);
        controls.update();
      }
    }

    framed.current = true;
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  const onNote = (note, point) => {
    playPluck(noteFreq(note));
    onNotePlay?.(note);

    const pos = point && group.current
      ? group.current.worldToLocal(point.clone())
      : new THREE.Vector3(0, 0.4, 0.2);
    pos.y += 0.08;
    noteSequence.current += 1;
    setFloatNote({ note, position: pos, id: `${noteSequence.current}-${note}` });

    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 12, 12),
      new THREE.MeshBasicMaterial({ color: NOTE_FG, transparent: true, opacity: 0.95, depthWrite: false })
    );
    if (point) flash.position.copy(point);
    scene.add(flash);
    flashes.current.push({ mesh: flash, age: 0 });
    invalidate();
  };

  const strikeMesh = e => {
    if (!e.object?.userData?.isTineSurface) return;
    e.stopPropagation();
    if (!span || !group.current) return;
    const local = group.current.worldToLocal(e.point.clone());
    const { box, axis } = span;
    const width = box.max[axis] - box.min[axis] || 1;
    const frac = THREE.MathUtils.clamp((local[axis] - box.min[axis]) / width, 0, 0.9999);
    onNote(TINES[Math.min(TINES.length - 1, Math.floor(frac * TINES.length))], e.point);
  };

  useFrame((_, dt) => {
    if (flashes.current.length) {
      flashes.current = flashes.current.filter(f => {
        f.age += dt;
        const k = 1 - f.age / 0.4;
        if (k <= 0) {
          scene.remove(f.mesh);
          f.mesh.geometry.dispose();
          f.mesh.material.dispose();
          return false;
        }
        f.mesh.material.opacity = 0.95 * k;
        f.mesh.scale.setScalar(1 + f.age * 3);
        return true;
      });
      invalidate();
    }
  });

    return (
    <group ref={group}>
      <primitive object={content} onPointerDown={strikeMesh} />
      {floatNote && (
        <FloatingNote key={floatNote.id} note={floatNote.note} position={floatNote.position} />
      )}
    </group>
  );
}

export default function ModelViewer({
  url,
  minZoomDistance = 0.9,
  maxZoomDistance = 8,
  onNotePlay
}) {
  // onNotePlay kept optional for external hooks
  const controlsRef = useRef(null);

  useEffect(() => {
    try {
      useGLTF.preload(url);
    } catch {
      /* ignore */
    }
  }, [url]);

  return (
    <ErrorBoundary>
      <div className="model-stage">
        <Canvas
          dpr={[1, 1]}
          frameloop="demand"
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.setClearColor(BG, 1);
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
          camera={{ fov: 30, position: [0, 0.08, 2.1], near: 0.05, far: 100 }}
          className="viewer-canvas"
        >
          <ambientLight intensity={1.2} color="#fff4f5" />
          <directionalLight position={[3, 5, 4]} intensity={1.25} color="#fff7f7" />
          <directionalLight position={[-3, 2, 2]} intensity={0.35} color="#ffd7d9" />

          <Suspense fallback={<Loader />}>
            <KalimbaModel url={url} onNotePlay={onNotePlay} />
          </Suspense>

          <OrbitControls
            ref={controlsRef}
            makeDefault
            enablePan={false}
            target={[0, 0, 0]}
            minDistance={minZoomDistance}
            maxDistance={maxZoomDistance}
            minPolarAngle={Math.PI * 0.28}
            maxPolarAngle={Math.PI * 0.78}
            rotateSpeed={0.6}
            zoomSpeed={1.15}
            onChange={() => invalidate()}
          />
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
