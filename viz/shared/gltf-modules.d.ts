declare module "*.gltf" {
  const value: {
    buffers: {uri: string; byteLength?: number}[];
    bufferViews: {byteOffset?: number; byteLength: number}[];
    accessors: {
      bufferView: number;
      byteOffset?: number;
      componentType: number;
      count: number;
      type: string;
    }[];
    meshes: {
      primitives: {
        attributes: {POSITION: number; NORMAL?: number};
        indices?: number;
      }[];
    }[];
  };
  export default value;
}
