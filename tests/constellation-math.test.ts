import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  PARTICLE_COUNT,
  MAX_CONNECTION_DISTANCE,
  MAX_CONNECTION_DISTANCE_SQ,
  createConstellationParticles,
  updateConstellationParticles,
  findConstellationFilaments,
  type ConstellationParticle,
} from "../src/components/control-plane/fallback/constellation-math";

describe("constellation-math", () => {
  describe("createConstellationParticles", () => {
    it("creates exactly 240 particles by default", () => {
      const particles = createConstellationParticles(800, 600);
      assert.equal(particles.length, PARTICLE_COUNT);
      assert.equal(particles.length, 240);
    });

    it("respects custom particle counts", () => {
      const particles = createConstellationParticles(800, 600, 100);
      assert.equal(particles.length, 100);
    });

    it("initializes all particles within bounds with valid properties", () => {
      const width = 800;
      const height = 600;
      const particles = createConstellationParticles(width, height);

      let microCount = 0;
      let clusterCount = 0;
      let hubCount = 0;

      for (const p of particles) {
        assert.ok(p.x >= 0 && p.x <= width, `x=${p.x} out of bounds`);
        assert.ok(p.y >= 0 && p.y <= height, `y=${p.y} out of bounds`);
        assert.ok(Number.isFinite(p.vx), "vx is not finite");
        assert.ok(Number.isFinite(p.vy), "vy is not finite");
        assert.ok(p.radius > 0, "radius must be positive");
        assert.ok(p.baseAlpha > 0 && p.baseAlpha <= 1.0, "baseAlpha out of range");
        assert.ok(p.alpha > 0 && p.alpha <= 1.0, "alpha out of range");

        if (p.tier === "micro") microCount++;
        else if (p.tier === "cluster") clusterCount++;
        else if (p.tier === "hub") hubCount++;
      }

      // Micro tier is roughly 70%, cluster roughly 20%, hub roughly 10%
      assert.ok(microCount > 100, `Expected >100 micro particles, got ${microCount}`);
      assert.ok(clusterCount > 20, `Expected >20 cluster particles, got ${clusterCount}`);
      assert.ok(hubCount > 5, `Expected >5 hub particles, got ${hubCount}`);
      assert.equal(microCount + clusterCount + hubCount, 240);
    });
  });

  describe("updateConstellationParticles", () => {
    it("advances particle positions according to velocity and dt", () => {
      const particle: ConstellationParticle = {
        x: 100,
        y: 100,
        vx: 10,
        vy: -5,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "cluster",
      };

      const dt = 0.5;
      updateConstellationParticles([particle], 800, 600, dt);

      assert.equal(particle.x, 105); // 100 + 10 * 0.5
      assert.equal(particle.y, 97.5); // 100 - 5 * 0.5
      assert.notEqual(particle.pulsePhase, 0);
    });

    it("reflects particles elastically at boundaries", () => {
      // Left boundary reflection
      const pLeft: ConstellationParticle = {
        x: 5,
        y: 100,
        vx: -20,
        vy: 0,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "micro",
      };
      updateConstellationParticles([pLeft], 800, 600, 0.1);
      assert.ok(pLeft.vx > 0, "Left boundary should reflect vx to positive");
      assert.ok(pLeft.x >= 10, "x should be clamped to margin");

      // Right boundary reflection
      const pRight: ConstellationParticle = {
        x: 795,
        y: 100,
        vx: 20,
        vy: 0,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "micro",
      };
      updateConstellationParticles([pRight], 800, 600, 0.1);
      assert.ok(pRight.vx < 0, "Right boundary should reflect vx to negative");
      assert.ok(pRight.x <= 790, "x should be clamped to width - margin");
    });

    it("applies gentle mouse repulsion when cursor is near", () => {
      const p: ConstellationParticle = {
        x: 200,
        y: 200,
        vx: 0,
        vy: 0,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "cluster",
      };

      // Mouse placed 20px to the left of particle
      updateConstellationParticles([p], 800, 600, 0.1, { x: 180, y: 200 });

      // Particle should be pushed to the right (x > 200)
      assert.ok(p.x > 200, `Expected p.x > 200, got ${p.x}`);
    });
  });

  describe("findConstellationFilaments", () => {
    it("connects particles within MAX_CONNECTION_DISTANCE (85px)", () => {
      const p1: ConstellationParticle = {
        x: 100,
        y: 100,
        vx: 0,
        vy: 0,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "cluster",
      };
      const p2: ConstellationParticle = {
        x: 140, // distance = 40px <= 85px
        y: 100,
        vx: 0,
        vy: 0,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "cluster",
      };

      const filaments = findConstellationFilaments([p1, p2], 800, 600, MAX_CONNECTION_DISTANCE);
      assert.equal(filaments.length, 1);
      assert.equal(filaments[0]?.i, 0);
      assert.equal(filaments[0]?.j, 1);
      assert.equal(filaments[0]?.dist, 40);
      assert.ok(filaments[0]?.alpha > 0, "alpha should be positive");
    });

    it("does not connect particles beyond MAX_CONNECTION_DISTANCE (85px)", () => {
      const p1: ConstellationParticle = {
        x: 100,
        y: 100,
        vx: 0,
        vy: 0,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "cluster",
      };
      const p2: ConstellationParticle = {
        x: 200, // distance = 100px > 85px
        y: 100,
        vx: 0,
        vy: 0,
        radius: 2,
        baseAlpha: 0.8,
        alpha: 0.8,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "cluster",
      };

      const filaments = findConstellationFilaments([p1, p2], 800, 600, MAX_CONNECTION_DISTANCE);
      assert.equal(filaments.length, 0);
    });

    it("ensures connection pair uniqueness (no duplicate reverse edges)", () => {
      const particles = createConstellationParticles(400, 400, 30);
      const filaments = findConstellationFilaments(particles, 400, 400, 85);

      const seen = new Set<string>();
      for (const f of filaments) {
        const key = `${Math.min(f.i, f.j)}-${Math.max(f.i, f.j)}`;
        assert.ok(!seen.has(key), `Duplicate edge detected for pair ${key}`);
        seen.add(key);
      }
    });

    it("calculates proximity distance accurately matching Euclidean metric", () => {
      const p1: ConstellationParticle = {
        x: 50,
        y: 50,
        vx: 0,
        vy: 0,
        radius: 2,
        baseAlpha: 1.0,
        alpha: 1.0,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "hub",
      };
      const p2: ConstellationParticle = {
        x: 50 + 30,
        y: 50 + 40, // 3-4-5 right triangle -> dist = 50px
        vx: 0,
        vy: 0,
        radius: 2,
        baseAlpha: 1.0,
        alpha: 1.0,
        pulsePhase: 0,
        pulseSpeed: 1,
        tier: "hub",
      };

      const filaments = findConstellationFilaments([p1, p2], 800, 600, 85);
      assert.equal(filaments.length, 1);
      assert.equal(filaments[0]?.dist, 50);

      // Expected alpha: (1 - 50 / 85) * 0.40 * 1.0 = (35 / 85) * 0.40 ≈ 0.1647
      const expectedAlpha = (1 - 50 / 85) * 0.4;
      assert.ok(Math.abs((filaments[0]?.alpha ?? 0) - expectedAlpha) < 1e-4);
    });
  });
});
