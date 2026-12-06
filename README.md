# Debug

<group
position={[position_X, position_Y, position_Z]}
rotation={[rotation_X, rotation_Y, rotation_Z]} >
{/\*\*
_ El modelo 3d tiene su punto de pivote descentrado
_ por lo que al girar el modelo, este orbita en circulos amplios en vez
_ de rotar sobre su propio eje
_ <Center> alinea el pivote del modelo al centro [0, 0, 0] \* \*/}
<Center>
<primitive object={model.scene} />
</Center>
</group>

Agregamos la rotacion a un objeto group que encapsula al modelo <primitive>, por que de esta manera le objeto 3d puede girar alredor del punto de origen de su contendor padre <group>

<Center> Calcula el bounding box del modelo y mueve internamente su posición para que su centro visual quede exactamente en las coordenadas [0, 0, 0] del <group>.
