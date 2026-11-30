import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { buildMediaObjectKey, sanitizeAssetSlug } from "@/lib/r2";
import {
  buildOtpAuthUri,
  decryptTotpSecret,
  encryptTotpSecret,
  generateTotpCode,
  generateTotpSecret,
  signTotpSessionCookie,
  verifyTotpCode,
  verifyTotpSessionCookie,
} from "@/lib/totp";
import {
  ALLOWED_MEDIA_MIME_TYPES,
  MAX_MEDIA_SIZE_BYTES,
  confirmMediaSchema,
  experienceSchema,
  presignMediaSchema,
  projectSchema,
  siteConfigDraftSchema,
  totpCodeSchema,
} from "@/lib/validations";

test("presignMediaSchema accepts allowed MIME types up to 5MB and rejects disallowed inputs", () => {
  for (const mimeType of ALLOWED_MEDIA_MIME_TYPES) {
    const valid = presignMediaSchema.safeParse({
      filename: "case-study-preview.webp",
      mimeType,
      sizeBytes: MAX_MEDIA_SIZE_BYTES,
    });
    assert.equal(valid.success, true, `Expected ${mimeType} to pass`);
  }

  const oversize = presignMediaSchema.safeParse({
    filename: "too-large.png",
    mimeType: "image/png",
    sizeBytes: MAX_MEDIA_SIZE_BYTES + 1,
  });
  assert.equal(oversize.success, false);

  const disallowedMime = presignMediaSchema.safeParse({
    filename: "resume.pdf",
    mimeType: "application/pdf",
    sizeBytes: 1024,
  });
  assert.equal(disallowedMime.success, false);

  const zeroBytes = presignMediaSchema.safeParse({
    filename: "empty.png",
    mimeType: "image/png",
    sizeBytes: 0,
  });
  assert.equal(zeroBytes.success, false);
});

test("confirmMediaSchema enforces media/ prefix and blocks path traversal or javascript URLs", () => {
  const valid = confirmMediaSchema.safeParse({
    key: "media/2026/11/a1b2c3-preview.webp",
    url: "https://media.example.com/media/2026/11/a1b2c3-preview.webp",
    filename: "preview.webp",
    mimeType: "image/webp",
    sizeBytes: 42000,
    width: 1200,
    height: 800,
    altText: "System architecture diagram",
  });
  assert.equal(valid.success, true);

  const badPrefix = confirmMediaSchema.safeParse({
    key: "avatars/hack.png",
    url: "https://media.example.com/avatars/hack.png",
    filename: "hack.png",
    mimeType: "image/png",
    sizeBytes: 1024,
  });
  assert.equal(badPrefix.success, false);

  const traversal = confirmMediaSchema.safeParse({
    key: "media/2026/11/../secret.png",
    url: "https://media.example.com/media/2026/11/../secret.png",
    filename: "secret.png",
    mimeType: "image/png",
    sizeBytes: 1024,
  });
  assert.equal(traversal.success, false);

  const jsUrl = confirmMediaSchema.safeParse({
    key: "media/2026/11/a1b2c3-preview.png",
    url: "javascript:alert(1)",
    filename: "preview.png",
    mimeType: "image/png",
    sizeBytes: 1024,
  });
  assert.equal(jsUrl.success, false);
});

test("entity Zod schemas validate verified portfolio shapes and reject invalid inputs", () => {
  assert.equal(totpCodeSchema.safeParse({ code: "123456" }).success, true);
  assert.equal(totpCodeSchema.safeParse({ code: "12345" }).success, false);
  assert.equal(totpCodeSchema.safeParse({ code: "12ab56" }).success, false);

  assert.equal(
    projectSchema.safeParse({
      slug: "fly-with-safety",
      title: "Fly With Safety",
      tagline: "Travel platform architecture.",
      overview: "Full-stack travel platform architecture.",
      role: "Partner & Technical Development Lead",
      category: "FULL_STACK",
      statusLabel: "Engineered Platform",
      previewVariant: "booking",
      liveUrl: "https://flywithsafety.com",
      repoUrl: null,
      techStack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"],
      layersTouched: ["Interface", "API", "Access", "Data", "Release"],
      caseStudyMd: "## Overview\nVerified architecture summary.",
      featured: true,
      isPublished: true,
      sortOrder: 1,
    }).success,
    true
  );

  assert.equal(
    experienceSchema.safeParse({
      organization: "DeSitudio Agency",
      role: "Partner & Web Design & Development Lead",
      location: "Dhaka, Bangladesh",
      periodLabel: "Jun 2025 – Present",
      summary: "Creative digital agency web platform and inquiry backend.",
      highlights: ["Built frontend platform and Express/Prisma backend."],
      techStack: ["React", "TypeScript", "Express.js", "Prisma"],
      layersTouched: ["Interface", "API", "Data"],
      isCurrent: true,
      showOnResume: true,
      sortOrder: 2,
    }).success,
    true
  );

  const sixLayers = Array.from({ length: 6 }, (_, idx) => ({
    index: `0${idx + 1}`,
    title: `Layer ${idx + 1}`,
    role: "Layer responsibility",
    stack: ["TypeScript"],
    trace: ["request -> response"],
  }));

  assert.equal(
    siteConfigDraftSchema.safeParse({
      identity: {
        fullName: "Sahabul Islam Sifat",
        handle: "@sahabulislamsifat",
        monogram: "SI",
        title: "Design-Minded Full-Stack Web Developer",
        location: "Dhaka, Bangladesh",
        timezone: "GMT+6",
        avatarUrl: null,
        philosophy:
          "A positive spirit, learning from life, creating with purpose, and growing through every experience.",
        statusLabel: "Building thoughtful web systems",
      },
      seo: {
        siteUrl: "https://sahabulislamsifat.vercel.app",
        title: "Sahabul Islam Sifat",
        description: "Personal portfolio of Sahabul Islam Sifat.",
        ogImageUrl: null,
      },
      hero: {
        headline: "Building thoughtful web systems",
        subheadline: "Design-minded full-stack developer.",
        primaryCtaLabel: "Explore Work",
        secondaryCtaLabel: "Read Story",
      },
      stackLayers: sixLayers,
      contact: {
        email: "sahabulislamsifat@gmail.com",
        availabilityNote: "Open to collaborations.",
      },
      resumeMeta: {
        headline: "Design-Minded Full-Stack Web Developer",
        summary: "Full-stack TypeScript engineer.",
      },
    }).success,
    true
  );
});

test("AES-256-GCM TOTP secret encryption/decryption roundtrip and tamper detection", () => {
  const hexKey = crypto.randomBytes(32).toString("hex");
  const base64Key = crypto.randomBytes(32).toString("base64");
  const secret = generateTotpSecret();

  const encryptedHex = encryptTotpSecret(secret, hexKey);
  assert.equal(decryptTotpSecret(encryptedHex, hexKey), secret);

  const encryptedB64 = encryptTotpSecret(secret, base64Key);
  assert.equal(decryptTotpSecret(encryptedB64, base64Key), secret);

  // Tamper with ciphertext segment (first char modifies real payload bits, not trailing base64url padding)
  const parts = encryptedHex.split(".");
  parts[3] = `${parts[3].startsWith("A") ? "B" : "A"}${parts[3].slice(1)}`;
  assert.throws(() => decryptTotpSecret(parts.join("."), hexKey));

  // Tamper with auth tag segment
  const tagParts = encryptedHex.split(".");
  tagParts[2] = `${tagParts[2].startsWith("A") ? "B" : "A"}${tagParts[2].slice(1)}`;
  assert.throws(() => decryptTotpSecret(tagParts.join("."), hexKey));

  // Wrong decryption key
  const wrongKey = crypto.randomBytes(32).toString("hex");
  assert.throws(() => decryptTotpSecret(encryptedHex, wrongKey));
});

test("RFC 6238 TOTP generation, verification window, and signed cookie checks", () => {
  const secret = generateTotpSecret();
  const uri = buildOtpAuthUri("sahabulislamsifat@gmail.com", secret);
  assert.ok(uri.startsWith("otpauth://totp/"));
  assert.ok(uri.includes(`secret=${secret}`));

  const baseMs = 1_760_000_000_000;
  const code = generateTotpCode(secret, baseMs);
  assert.match(code, /^\d{6}$/);
  assert.equal(verifyTotpCode(secret, code, baseMs), true);
  assert.equal(verifyTotpCode(secret, code, baseMs + 30_000), true); // +1 step allowed
  assert.equal(verifyTotpCode(secret, code, baseMs + 90_000), false); // +3 steps rejected
  assert.equal(verifyTotpCode(secret, "00000x", baseMs), false);

  const signingSecret = "test-auth-secret-32-bytes-minimum-len";
  const nowSec = 1_760_000_000;
  const cookie = signTotpSessionCookie(
    "sahabulislamsifat@gmail.com",
    "nonce-123",
    nowSec,
    signingSecret
  );

  assert.equal(
    verifyTotpSessionCookie(
      cookie,
      "sahabulislamsifat@gmail.com",
      "nonce-123",
      nowSec + 60,
      signingSecret
    ),
    true
  );
  assert.equal(
    verifyTotpSessionCookie(
      cookie,
      "other@example.com",
      "nonce-123",
      nowSec + 60,
      signingSecret
    ),
    false
  );
  assert.equal(
    verifyTotpSessionCookie(
      cookie,
      "sahabulislamsifat@gmail.com",
      "wrong-nonce",
      nowSec + 60,
      signingSecret
    ),
    false
  );
  assert.equal(
    verifyTotpSessionCookie(
      cookie,
      "sahabulislamsifat@gmail.com",
      "nonce-123",
      nowSec + 60 * 60 * 13,
      signingSecret
    ),
    false
  );
});

test("buildMediaObjectKey formats collision-safe R2 media paths", () => {
  assert.equal(sanitizeAssetSlug("My Portrait (2026)!.png"), "my-portrait-2026");

  const fixedDate = new Date(Date.UTC(2026, 10, 30)); // Nov 2026
  const key = buildMediaObjectKey(
    "Fly With Safety Cover.WEBP",
    "image/webp",
    fixedDate,
    "abc123def456"
  );
  assert.equal(key, "media/2026/11/abc123def456-fly-with-safety-cover.webp");

  const svgKey = buildMediaObjectKey(
    "architecture.svg",
    "image/svg+xml",
    fixedDate,
    "xyz789"
  );
  assert.equal(svgKey, "media/2026/11/xyz789-architecture.svg");
});
