/* Bagian three.js yang dipakai GrowthLab. Hanya yang disebut di sini yang masuk ke vendor/three-gl.min.js.
   Cara membuat ulang (di folder sementara, bukan di folder proyek):
     npm i three@0.188.0 esbuild && cp <proyek>/tools/three/isi.js . &&
     npx esbuild isi.js --bundle --minify --format=iife --global-name=THREE --target=es2020,safari15 \
       --banner:js='/*! three.js 0.188.0, lisensi MIT, https://threejs.org/license, dirakit dari tools/three/isi.js *\/' --outfile=three-gl.min.js */
export { Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, MeshLambertMaterial, BoxGeometry, CylinderGeometry, SphereGeometry,
  HemisphereLight, DirectionalLight, Color, Vector2, Vector3, Euler, Quaternion, Matrix4, Raycaster, BufferGeometry, Float32BufferAttribute,
  QuadraticBezierCurve3, CatmullRomCurve3, TubeGeometry, ConeGeometry, PCFShadowMap } from "three";
