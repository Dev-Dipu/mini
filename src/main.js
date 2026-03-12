import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/Addons.js";

gsap.registerPlugin(DrawSVGPlugin);

const loaderStroke = document.querySelector("#loaderStroke");
const loader = document.querySelector("#loader");

const brush = document.querySelector("#brushPath");
const handPaths = document.querySelectorAll("#handPath path");

// initial states
gsap.set(loaderStroke, { drawSVG: "0%" });
gsap.set(brush, { drawSVG: "0%" });
gsap.set(handPaths, { drawSVG: "0%" });

// MASTER TIMELINE
const tl = gsap.timeline();

// LOADER
tl.to(loaderStroke, {
    drawSVG: "0% 100%",
    duration: 1.8,
    ease: "slow(0.7,0.7,false)",
})

    .to(loader, {
        backgroundColor: "transparent",
    })

    .to(loaderStroke, {
        drawSVG: "100% 100%",
        duration: 1.2,
        ease: "slow(0.4,0.8,false)",
    })

    .to(loader, {
        autoAlpha: 0,
        duration: 0.6,
    })

    // HERO ANIMATION

    .from(handPaths, {
        opacity: 0,
        y: 20,
        ease: "slow(0.4,0.8,false)",
    })

    .to(brush, {
        drawSVG: "0% 100%",
        duration: 2.4,
        ease: "power3.inOut",
    })

    .to(
        handPaths,
        {
            drawSVG: "0% 100%",
            duration: 1.4,
            stagger: 0.06,
            ease: "slow(0.7,0.7,false)",
        },
        "-=1.2",
    );

export default class Experience {
    constructor(canvas) {
        this.canvas = canvas;

        /* SCENE */

        this.scene = new THREE.Scene();

        /* SIZES */

        this.sizes = {
            width: window.innerWidth,
            height: window.innerHeight,
        };

        /* CAMERA */

        this.camera = new THREE.PerspectiveCamera(
            60,
            this.sizes.width / this.sizes.height,
            0.1,
            100,
        );

        this.camera.position.set(0, 1, 4);

        this.scene.add(this.camera);

        /* RENDERER */

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
        });

        this.renderer.setSize(this.sizes.width, this.sizes.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        /* CLOCK */

        this.clock = new THREE.Clock();

        /* LOADERS */

        this.gltfLoader = new GLTFLoader();

        /* METHODS */

        this.setLights();
        this.loadTube();
        this.setParticles();
        this.resize();
        this.update();
    }

    setLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambient);

        const point = new THREE.PointLight(0xb38fea, 5, 10);
        point.position.set(0, 0, 2);

        this.scene.add(point);
    }

    loadTube() {
        this.gltfLoader.load(
            "/model/tube.glb",

            (gltf) => {
                this.tube = gltf.scene;

                this.tube.scale.set(20, 20, 20);

                this.tube.traverse((child) => {
                    if (child.isMesh) {
                        child.material = new THREE.MeshPhysicalMaterial({
                            color: "#ffffff",

                            roughness: 0,

                            metalness: 0,

                            transmission: 1,

                            thickness: 1.5,

                            ior: 1.6,
                        });
                    }
                });

                this.scene.add(this.tube);
            },
        );
    }

    setParticles() {
        const count = 2000;

        const geometry = new THREE.BufferGeometry();

        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3 + 0] = (Math.random() - 0.5) * 6;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
        }

        geometry.setAttribute(
            "position",
            new THREE.BufferAttribute(positions, 3),
        );

        const material = new THREE.PointsMaterial({
            size: 0.01,
            color: "#B38FEA",
        });

        this.particles = new THREE.Points(geometry, material);

        this.scene.add(this.particles);
    }

    resize() {
        window.addEventListener("resize", () => {
            this.sizes.width = window.innerWidth;
            this.sizes.height = window.innerHeight;

            this.camera.aspect = this.sizes.width / this.sizes.height;
            this.camera.updateProjectionMatrix();

            this.renderer.setSize(this.sizes.width, this.sizes.height);
        });
    }

    update() {
        const elapsed = this.clock.getElapsedTime();

        if (this.tube) {
            this.tube.rotation.y = elapsed * 0.2;
        }

        if (this.particles) {
            this.particles.rotation.y = elapsed * 0.05;
        }

        this.renderer.render(this.scene, this.camera);

        requestAnimationFrame(() => {
            this.update();
        });
    }
}

    const canvas = document.querySelector(".webgl");
    const experience = new Experience(canvas);

