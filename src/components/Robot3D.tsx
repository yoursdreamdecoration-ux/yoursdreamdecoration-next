"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type RobotMood = "happy" | "sad" | "frustrated" | "excited";
export type RobotFacing = "left" | "right" | "front";

export default function Robot3D({
  mood = "happy",
  walking = true,
  facing = "front",
  sitting = false,
}: {
  mood?: RobotMood;
  walking?: boolean;
  facing?: RobotFacing;
  sitting?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<RobotMood>(mood);
  const walkingRef = useRef<boolean>(walking);
  const facingRef = useRef<RobotFacing>(facing);
  const sittingRef = useRef<boolean>(sitting);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    walkingRef.current = walking;
  }, [walking]);

  useEffect(() => {
    facingRef.current = facing;
  }, [facing]);

  useEffect(() => {
    sittingRef.current = sitting;
  }, [sitting]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = 112;
    const height = 128;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.2, 0.35, 7.6);
    camera.lookAt(0, -0.1, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.7);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xf472b6, 1.2);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    // Materials
    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xf5f3ff,
      roughness: 0.2,
      metalness: 0.15,
    });
    const purpleMat = new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      roughness: 0.25,
      metalness: 0.35,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      roughness: 0.1,
      metalness: 0.8,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.5,
      roughness: 0.1,
    });
    const pinkMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      emissive: 0xec4899,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    });

    const robot = new THREE.Group();
    scene.add(robot);

    // Head group (follows mouse)
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.78;
    robot.add(headGroup);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.32, 1.32), whiteMat);
    headGroup.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.76, 0.12), visorMat);
    visor.position.set(0, 0, 0.65);
    headGroup.add(visor);

    const eyeGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.34, 0.04, 0.72);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.34, 0.04, 0.72);
    headGroup.add(leftEye, rightEye);

    const hpGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.26, 20);
    const hpLeft = new THREE.Mesh(hpGeo, purpleMat);
    hpLeft.rotation.z = Math.PI / 2;
    hpLeft.position.set(-0.98, 0, 0);
    const hpRight = hpLeft.clone();
    hpRight.position.x = 0.98;
    headGroup.add(hpLeft, hpRight);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.44, 12), purpleMat);
    stem.position.set(0, 0.84, 0);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), pinkMat);
    tip.position.set(0, 1.12, 0);
    headGroup.add(stem, tip);

    // Body
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.7, 1.02, 24), purpleMat);
    body.position.y = -0.45;
    robot.add(body);

    const chestDot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), pinkMat);
    chestDot.position.set(0, -0.42, 0.61);
    robot.add(chestDot);

    // Helper to build a cute palm + fingers hand
    const buildHand = (side: -1 | 1) => {
      const hand = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.14), whiteMat);
      hand.add(palm);
      const fingerGeo = new THREE.CapsuleGeometry(0.035, 0.12, 6, 8);
      for (let i = 0; i < 4; i++) {
        const finger = new THREE.Mesh(fingerGeo, whiteMat);
        finger.position.set(-0.095 + i * 0.063, -0.18, 0);
        hand.add(finger);
      }
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.09, 6, 8), purpleMat);
      // Mirror thumb naturally inward toward body center
      thumb.position.set(-side * 0.16, -0.02, 0.03);
      thumb.rotation.z = side * 0.65;
      hand.add(thumb);
      return hand;
    };

    // Arms with detailed palm & fingers (symmetrical)
    const armGeo = new THREE.CapsuleGeometry(0.14, 0.36, 8, 12);
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.74, -0.18, 0);
    const leftArm = new THREE.Mesh(armGeo, whiteMat);
    leftArm.position.set(-0.12, -0.22, 0);
    const leftHand = buildHand(-1);
    leftHand.position.set(-0.12, -0.5, 0);
    leftArmPivot.add(leftArm, leftHand);
    robot.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.74, -0.18, 0.02);
    const rightArm = new THREE.Mesh(armGeo, whiteMat);
    rightArm.position.set(0.12, -0.22, 0);
    const rightHand = buildHand(1);
    rightHand.position.set(0.12, -0.5, 0);
    rightArmPivot.add(rightArm, rightHand);
    robot.add(rightArmPivot);

    // Walking Legs
    const legGeo = new THREE.CapsuleGeometry(0.16, 0.42, 8, 12);
    const footGeo = new THREE.BoxGeometry(0.38, 0.16, 0.52);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.3, -0.96, 0);
    const leftLeg = new THREE.Mesh(legGeo, whiteMat);
    leftLeg.position.y = -0.32;
    const leftFoot = new THREE.Mesh(footGeo, purpleMat);
    leftFoot.position.set(0, -0.62, 0.12);
    leftLegPivot.add(leftLeg, leftFoot);
    robot.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.3, -0.96, 0);
    const rightLeg = new THREE.Mesh(legGeo, whiteMat);
    rightLeg.position.y = -0.32;
    const rightFoot = new THREE.Mesh(footGeo, purpleMat);
    rightFoot.position.set(0, -0.62, 0.12);
    rightLegPivot.add(rightLeg, rightFoot);
    robot.add(rightLegPivot);

    // Track mouse position across viewport
    const mouse = { x: 0, y: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      mouse.x = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
      mouse.y = Math.max(-1, Math.min(1, (e.clientY - cy) / 360));
    };
    window.addEventListener("mousemove", handleMouseMove);

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const currentMood = moodRef.current;
      const isWalking = walkingRef.current;

      // Mood eye colors & animation
      if (currentMood === "sad") {
        eyeMat.color.setHex(0x60a5fa);
        eyeMat.emissive.setHex(0x3b82f6);
        pinkMat.color.setHex(0x60a5fa);
        pinkMat.emissive.setHex(0x3b82f6);
        leftEye.scale.set(1, 0.55, 1);
        rightEye.scale.set(1, 0.55, 1);
        headGroup.rotation.x += (0.28 - headGroup.rotation.x) * 0.08;
        headGroup.rotation.z = Math.sin(t * 2) * 0.06;
        rightArmPivot.rotation.z = -0.2;
      } else if (currentMood === "frustrated") {
        eyeMat.color.setHex(0xf87171);
        eyeMat.emissive.setHex(0xef4444);
        pinkMat.color.setHex(0xef4444);
        pinkMat.emissive.setHex(0xef4444);
        leftEye.scale.set(1.1, 0.45, 1);
        rightEye.scale.set(1.1, 0.45, 1);
        headGroup.rotation.z = Math.sin(t * 26) * 0.09;
        headGroup.rotation.x += (0.1 - headGroup.rotation.x) * 0.1;
        rightArmPivot.rotation.z = -0.6 + Math.sin(t * 14) * 0.3;
      } else if (currentMood === "excited") {
        eyeMat.color.setHex(0x34d399);
        eyeMat.emissive.setHex(0x10b981);
        pinkMat.color.setHex(0xf472b6);
        pinkMat.emissive.setHex(0xec4899);
        leftEye.scale.set(1.2, 1.2, 1);
        rightEye.scale.set(1.2, 1.2, 1);
        robot.position.y = Math.abs(Math.sin(t * 7)) * 0.25;
        headGroup.rotation.z = 0;
        // Raise both arms OUTWARD visibly to celebrate!
        rightArmPivot.rotation.z = 2.25 + Math.sin(t * 10) * 0.35;
        leftArmPivot.rotation.z = -0.35 - Math.sin(t * 10) * 0.15;
      } else {
        // Happy default
        eyeMat.color.setHex(0x22d3ee);
        eyeMat.emissive.setHex(0x22d3ee);
        pinkMat.color.setHex(0xec4899);
        pinkMat.emissive.setHex(0xec4899);
        leftEye.scale.set(1, 1, 1);
        rightEye.scale.set(1, 1, 1);
        headGroup.rotation.z = 0;
        leftArmPivot.rotation.z = -0.1;
        robot.position.y = isWalking ? Math.abs(Math.sin(t * 6.5)) * 0.12 : Math.sin(t * 2.2) * 0.08;
        // Wave hello outward only during the first 3 seconds, then relax at side
        if (t < 3.0) {
          rightArmPivot.rotation.z = 2.15 + Math.sin(t * 7.5) * 0.4;
        } else {
          rightArmPivot.rotation.z += (0.12 - rightArmPivot.rotation.z) * 0.08;
        }
      }

      // Smoothly follow mouse with head
      if (currentMood !== "sad") {
        const targetRotY = mouse.x * 0.58;
        const targetRotX = mouse.y * 0.32;
        headGroup.rotation.y += (targetRotY - headGroup.rotation.y) * 0.1;
        headGroup.rotation.x += (targetRotX - headGroup.rotation.x) * 0.1;
      }

      // Smoothly turn body toward walking direction
      const currentFacing = facingRef.current;
      const targetBodyY =
        currentFacing === "left" ? -0.78 : currentFacing === "right" ? 0.78 : 0;
      robot.rotation.y += (targetBodyY - robot.rotation.y) * 0.1;

      // Walking or sitting leg animation
      if (sittingRef.current) {
        // Legs bent forward like sitting on a wall/photo edge, gently dangling!
        leftLegPivot.rotation.x = -1.35 + Math.sin(t * 3.0) * 0.14;
        rightLegPivot.rotation.x = -1.35 + Math.cos(t * 3.0) * 0.14;
        leftArmPivot.rotation.x = 0;
        robot.position.y = -0.12 + Math.sin(t * 2.0) * 0.03;
      } else if (isWalking) {
        const swing = Math.sin(t * 6.5) * 0.52;
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.6;
      } else {
        leftLegPivot.rotation.x *= 0.85;
        rightLegPivot.rotation.x *= 0.85;
        leftArmPivot.rotation.x *= 0.85;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(frameId);
      renderer.dispose();
      container.innerHTML = "";
    };
  }, []);

  return <div ref={containerRef} className="h-[128px] w-[112px]" />;
}
