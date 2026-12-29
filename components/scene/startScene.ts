import * as THREE from 'three';
import { diveAt, VIEW_HEIGHT, VIEW_HEIGHT_COMPACT } from '@/lib/dive';
import {
  backdropFragment,
  backdropVertex,
  beamFragment,
  beamVertex,
  lightFragment,
  lightVertex,
  KIND,
} from './shaders';
import { Batch, buildDiver, buildWorld, fishGeometry, rand, solidMaterial } from './world';

const FOV = 34;
/** Camera distance at which the view is `view` units tall. */
const distanceFor = (view: number) => view / 2 / Math.tan((FOV * Math.PI) / 360);
/** Waterline position in the first screen, from the top. Matches --surface in globals.css. */
const SURFACE = 0.54;
const TRAIL = 6;
const FISH = 26;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Runs the dive in `canvas` until the returned function is called. */
export function startScene(canvas: HTMLCanvasElement, still: boolean): () => void {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  // Shaders write display colours directly.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 160);

  const backdropUniforms = {
    uSize: { value: new THREE.Vector2() },
    uTime: { value: 0 },
    uSurface: { value: SURFACE },
    uCenter: { value: 0.7 },
    uReveal: { value: 0 },
  };
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: backdropUniforms,
      vertexShader: backdropVertex,
      fragmentShader: backdropFragment,
      depthTest: false,
      depthWrite: false,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -1;
  scene.add(backdrop);

  const uniforms = {
    uTime: { value: 0 },
    uViewHeight: { value: VIEW_HEIGHT },
    uReveal: { value: 0 },
    uFogStart: { value: 18 },
    uTorch: { value: new THREE.Vector3() },
    uTorchDir: { value: new THREE.Vector3(1, 0, 0) },
  };
  const material = solidMaterial(uniforms);
  const { group: world, paths } = buildWorld(material);
  scene.add(world);

  // Requests: bright heads with fading trails, running along every pipe and street.
  const small = window.innerWidth < 900;
  const packetCount = small ? 130 : 260;
  const totalLength = paths.reduce((sum, path) => sum + path.length, 0);
  const packets = Array.from({ length: packetCount }, (_, i) => {
    let pick = rand(i, 11) * totalLength;
    const path = paths.find((p) => (pick -= p.length) <= 0) ?? paths[0];
    return { path, offset: rand(i, 12), speed: (3 + rand(i, 13) * 4) * (rand(i, 14) > 0.5 ? 1 : -1) };
  });
  const lightPositions = new Float32Array(packetCount * TRAIL * 3);
  const lightSizes = new Float32Array(packetCount * TRAIL).map((_, i) => 0.95 * (1 - (i % TRAIL) / TRAIL) + 0.12);
  const lightGeometry = new THREE.BufferGeometry();
  const lightAttribute = new THREE.BufferAttribute(lightPositions, 3).setUsage(THREE.DynamicDrawUsage);
  lightGeometry.setAttribute('position', lightAttribute);
  lightGeometry.setAttribute('aSize', new THREE.BufferAttribute(lightSizes, 1));
  const lightUniforms = { uPixels: { value: 1 }, uFogStart: uniforms.uFogStart };
  const lights = new THREE.Points(
    lightGeometry,
    new THREE.ShaderMaterial({
      uniforms: lightUniforms,
      vertexShader: lightVertex,
      fragmentShader: lightFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  lights.frustumCulled = false;
  world.add(lights);

  const { group: diver, legs } = buildDiver(material);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 9, 40, 1, true).translate(0, -4.5, 0).rotateZ(Math.PI / 2),
    new THREE.ShaderMaterial({
      vertexShader: beamVertex,
      fragmentShader: beamFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  beam.position.set(0.8, 0.02, 0);
  diver.add(beam);
  scene.add(diver);

  const shoal = new Batch(fishGeometry());
  for (let i = 0; i < FISH; i++) shoal.add([0, 0, 0], [1, 1, 1], new THREE.Color('#9fd6d2'), KIND.plain);
  const fish = shoal.build(material);
  scene.add(fish);

  let width = 1;
  let height = 1;
  let center = 0.7;
  let view = VIEW_HEIGHT;
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const compact = width < 900;
    center = compact ? 0.76 : 0.72;
    view = compact ? VIEW_HEIGHT_COMPACT : VIEW_HEIGHT;
    uniforms.uViewHeight.value = view;
    uniforms.uFogStart.value = distanceFor(view) - 10;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.25 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Slide the picture so the tower sits beside the text and the horizon sits on the waterline.
    camera.projectionMatrix.elements[8] = -(center * 2 - 1);
    camera.projectionMatrix.elements[9] = SURFACE * 2 - 1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    renderer.getDrawingBufferSize(backdropUniforms.uSize.value);
    backdropUniforms.uCenter.value = center;
    lightUniforms.uPixels.value = (backdropUniforms.uSize.value.y / view) * distanceFor(view);
    diver.scale.setScalar(compact ? 1.15 : 1);
  };

  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0, dive: Number.NaN };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / width) * 2 - 1;
    pointer.y = (e.clientY / height) * 2 - 1;
  };

  const target = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  const spot = new THREE.Vector3();

  const render = (time: number) => {
    const t = still ? 6 : time / 1000;
    const dive = diveAt(window.scrollY, height, document.documentElement.scrollHeight, view);
    uniforms.uReveal.value = dive.reveal;
    backdropUniforms.uReveal.value = dive.reveal;
    eased.x = mix(eased.x, pointer.x, 0.04);
    eased.y = mix(eased.y, pointer.y, 0.04);
    if (Number.isNaN(eased.dive) || still) eased.dive = dive.y;
    eased.dive = mix(eased.dive, dive.y, 0.06);

    uniforms.uTime.value = t;
    backdropUniforms.uTime.value = t;
    backdropUniforms.uSurface.value = SURFACE + dive.y / view;

    const sway = eased.x * 0.05 * (1 - dive.reveal * 0.4);
    const distance = distanceFor(view) + dive.reveal * 10;
    camera.position.set(Math.sin(sway) * distance, dive.y, Math.cos(sway) * distance);
    camera.rotation.set(-dive.reveal * 0.52, sway, 0, 'YXZ');
    world.rotation.y = 0.52 + dive.progress * 2.6 + Math.sin(t * 0.1) * 0.03;

    packets.forEach(({ path, offset, speed }, i) => {
      for (let k = 0; k < TRAIL; k++) {
        const travelled = offset + (t * speed - Math.sign(speed) * k * 0.2) / path.length;
        spot.lerpVectors(path.from, path.to, travelled - Math.floor(travelled));
        spot.toArray(lightPositions, (i * TRAIL + k) * 3);
      }
    });
    lightAttribute.needsUpdate = true;

    // The diver keeps pace a little late, and looks where the pointer is.
    const compact = width < 900;
    const reach = 5.6 + Math.min(1, -dive.y / 60) * 0.8;
    diver.position.set(
      (compact ? -4.6 : -reach) + Math.sin(t * 0.4) * 0.3,
      eased.dive - (compact ? 9.6 : 4.6) - eased.y * 1.6 + Math.sin(t * 0.9) * 0.16 + dive.reveal * 2,
      6,
    );
    diver.rotation.set(0, 0.42, 0.14 - eased.y * 0.22 + Math.sin(t * 0.6) * 0.04);
    legs.forEach((leg, i) => (leg.rotation.z = Math.sin(t * 3.2 + i * Math.PI) * 0.2));
    diver.updateMatrixWorld();
    uniforms.uTorch.value.set(0.8, 0.02, 0).applyMatrix4(diver.matrixWorld);
    uniforms.uTorchDir.value.set(1, 0, 0).transformDirection(diver.matrixWorld);

    for (let i = 0; i < FISH; i++) {
      const angle = t * 0.16 + rand(i, 21) * 1.1;
      const radius = 7.5 + rand(i, 22) * 3;
      dummy.position.set(
        Math.cos(angle) * radius,
        dive.y * 0.86 - 7 + rand(i, 23) * 3 + Math.sin(t + i) * 0.12,
        Math.sin(angle) * radius,
      );
      target.set(Math.cos(angle + 0.05) * radius, dummy.position.y, Math.sin(angle + 0.05) * radius);
      dummy.rotation.set(0, -Math.atan2(target.z - dummy.position.z, target.x - dummy.position.x), 0);
      dummy.updateMatrix();
      fish.setMatrixAt(i, dummy.matrix);
    }
    fish.instanceMatrix.needsUpdate = true;

    renderer.clear();
    renderer.render(scene, camera);
  };

  let frame = 0;
  const loop = (time: number) => {
    render(time);
    frame = requestAnimationFrame(loop);
  };
  // With reduced motion the scene only redraws when the reader moves it.
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  };
  const onResize = () => {
    resize();
    if (still) redraw();
  };

  resize();
  window.addEventListener('resize', onResize);
  if (still) {
    window.addEventListener('scroll', redraw, { passive: true });
    redraw();
  } else {
    window.addEventListener('pointermove', onPointer, { passive: true });
    frame = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', redraw);
    window.removeEventListener('pointermove', onPointer);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      }
    });
    renderer.dispose();
  };
}
