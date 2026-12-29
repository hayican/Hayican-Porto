"use client";

import { Environment, Lightformer } from "@react-three/drei";

export function StudioEnvironment() {
  return (
    <>
      <ambientLight color="#102C40" intensity={0.35} />
      <directionalLight position={[-4, 4, 5]} color="#F7FAFC" intensity={1.15} />
      <pointLight position={[3.5, 1.2, -2.5]} color="#CBFF00" intensity={2.2} distance={10} decay={2} />

      <Environment resolution={256} frames={1}>
        {/* Crisp Ice White key softbox */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#F7FAFC"
          position={[-4.2, 2.2, 4.0]}
          scale={[4.8, 6.2, 1]}
          target={[0, 0, 0]}
        />
        {/* Overhead specular strip carving fluid ridges */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#F7FAFC"
          position={[0.4, 5.0, 1.2]}
          scale={[7.5, 1.3, 1]}
          target={[0, 0, 0]}
        />
        {/* Deep Brand Navy studio fill */}
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#1A4B6E"
          position={[4.6, -1.2, 2.6]}
          scale={[6.0, 5.0, 1]}
          target={[0, 0, 0]}
        />
        {/* Signature Acid Lime grazing rim strip */}
        <Lightformer
          form="rect"
          intensity={4.6}
          color="#CBFF00"
          position={[3.8, 1.4, -3.4]}
          scale={[0.9, 6.8, 1]}
          target={[0, 0, 0]}
        />
        {/* Secondary cool back-left rim */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#F7FAFC"
          position={[-4.0, -0.6, -3.5]}
          scale={[1.2, 5.2, 1]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}
