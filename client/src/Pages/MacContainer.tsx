import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, useScroll, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface MacMeshes {
    screen?: THREE.Object3D & { rotation: THREE.Euler; material?: THREE.MeshStandardMaterial };
    matte?: THREE.Object3D & { material: THREE.MeshStandardMaterial };
}

export default function MacContainer() {
    const model = useGLTF("/mac.glb");
    const meshes: MacMeshes = {};
    const text = useTexture("/red.jpg");

    model.scene.traverse((object) => {
        if (object.name === 'screen') {
            meshes.screen = object as MacMeshes['screen'];
        }
        if (object.name === 'matte') {
            meshes.matte = object as MacMeshes['matte'];
        }
    });

    if (meshes.screen) {
        meshes.screen.rotation.x = THREE.MathUtils.degToRad(180);
    }

    if (meshes.matte?.material) {
        meshes.matte.material.map = text;
        meshes.matte.material.emissiveIntensity = 0;
        meshes.matte.material.metalness = 0;
        meshes.matte.material.roughness = 1;
    }

    const data = useScroll();
    useFrame(() => {
        if (meshes.screen) {
            meshes.screen.rotation.x = THREE.MathUtils.degToRad(180 - data.offset * 90);
        }
    });

    return (
        <group position={[0, -12, 20]}>
            {/* <OrbitControls /> */}

            <primitive object={model.scene} />
        </group>
    );
}


