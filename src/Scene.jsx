import { Center, OrbitControls } from "@react-three/drei"; //	Componentes y herramientas que facilitan el trabajo con Three.js.
import { useLoader, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"; //	Permite cargar modelos 3D en formato GLTF o GLB.
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js"; //	Permite descomprimir modelos que utilizan compresion Draco.
import { useControls } from "leva"; //	Proporciona una interfaz grafica para modificar valores durante el desarrollo.

export default function Scene() {
  /**
   * useRef() es un Hook de React que permite guardar una referencia mutable que persiste entre renderizados del componentes
   * utilizamos este hook para acceder directamente al objeto 3d
   */
  const groupRef = useRef();

  // Loaders
  const model = useLoader(GLTFLoader, "./Big_Head_Model.glb", (loader) => {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("./draco/");
    loader.setDRACOLoader(dracoLoader);
  });

  /** Debugger */

  // Controles de Leva para ajustar la posicion del modelo
  const { position_X, position_Y, position_Z } = useControls("Position", {
    position_X: {
      value: 0,
      min: -10,
      max: 10,
      step: 0.01,
    },
    position_Y: {
      value: 0,
      min: -10,
      max: 10,
      step: 0.01,
    },
    position_Z: {
      value: 0,
      min: -10,
      max: 10,
      step: 0.01,
    },
  });

  // Controles de Leva para ajustar la rotación inicial del modelo
  const { rotation_X, rotation_Y, rotation_Z } = useControls("Rotation", {
    rotation_X: {
      value: 0.04,
      min: -Math.PI,
      max: Math.PI,
      step: 0.01,
    },
    rotation_Y: {
      value: -3.2,
      min: -Math.PI,
      max: Math.PI,
      step: 0.01,
    },
    rotation_Z: {
      value: 0,
      min: -Math.PI,
      max: Math.PI,
      step: 0.01,
    },
  });

  // Controles de Leva para ajustar el comportamiento del cursor
  const { intensity, smoothness } = useControls("Seguimiento Cursor", {
    //Determina cuanto va a girar el modelo dependiendo de la posicon del cursor
    intensity: { value: 0.5, min: 0.1, max: 2, step: 0.1 },
    // Que tan rapido alcanza el cursor
    smoothness: { value: 0.2, min: 0.01, max: 0.5, step: 0.01 },
  });

  /*
   * useFrame() es un Hook de React Three Fiber que ejecuta una función en cada fotograma de renderizado de la escena.
   * Se ejecuta en cada fotograma (60fps+)
   * React Three Fiber nos proporciona un objeto llamado state con información sobre la escena (el cursor, la camara, el render, el reloj de animacion, etc)
   *   */
  useFrame((state) => {
    /**
     * Comprobamos que nuestro grupo existe
     * Si todavia no tenemos acceso al grupo 3D, salimos de esta ejecucion de la funcion
     */
    if (!groupRef.current) return;

    // state.pointer.x y state.pointer.y van de -1 a 1 segun la posicion del cursor en pantalla
    const targetRotY = state.pointer.x * intensity;
    const targetRotX = state.pointer.y * intensity;

    // Lerp suaviza el movimiento para que no sea brusco
    // Modificamos unicamente el segundo grupo para no sobrescribir la rotación inicial de Leva
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      smoothness,
    );

    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      smoothness,
    );
    // groupRef.current.rotation.y = targetRotY;
    // groupRef.current.rotation.x = targetRotX;
  });

  return (
    <>
      <ambientLight intensity={1.5} />
      <OrbitControls makeDefault />

      {/**
       * El atributo anchor reposiciona el pivot.
       * El atributo anchor debe ser un array que contenga los 3 ejes (x, y, z).
       * Por defecto, PivotControls tiene una visibilidad igual a la de los demás
       * objetos de la escena, por lo que puede ocultarse detrás de ellos.
       * El atributo 'depthTest' fuerza a PivotControls a renderizarse encima de la escena.
       */}
      {/* <PivotControls
        anchor={[0, 0, 0]}
        depthTest={false}
        lineWidth={4}
        scale={100}
        fixed={true}
      >
      </PivotControls> */}

      {/**
       * Primer grupo:
       * Controla la posición y la rotación inicial del modelo mediante Leva.
       * De esta manera, estos valores no son modificados por useFrame.
       */}
      <group
        position={[position_X, position_Y, position_Z]}
        rotation={[rotation_X, rotation_Y, rotation_Z]}
      >
        {/**
         * Segundo grupo:
         * Controla la rotación dinámica del modelo según la posición del cursor.
         * Utilizamos un grupo independiente para evitar sobrescribir
         * la rotación inicial establecida mediante Leva.
         */}
        <group ref={groupRef}>
          {/**
           * El modelo 3D tiene su punto de pivote descentrado,
           * por lo que al girarlo puede orbitar en círculos amplios
           * en vez de rotar sobre su propio eje.
           *
           * <Center> alinea el modelo con el centro [0, 0, 0]
           * utilizando su bounding box.
           */}
          <Center>
            <primitive object={model.scene} />
          </Center>
        </group>
      </group>
    </>
  );
}
