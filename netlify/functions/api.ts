import { handle } from "../../src/server/handle";

export default function handler(req: Request): Promise<Response> {
  return handle(req);
}

export const config = { path: "/api/*" };
