import prisma from "../../database/prisma.js";

export function healthLive(req, res) {
  return res.status(200).json({ status: "ok" });
}

export async function healthReady(req, res) {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: "ready"
    });
  } catch (error) {
    console.error("[HEALTH][READY] Database not reachable", {
      message: error.message,
      code: error.code
    });

    return res.status(503).json({
      status: "not_ready"
    });
  }
}
