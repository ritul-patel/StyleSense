import express from "express";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { once } from "node:events";
import router from "./index";
import { query } from "../../utils/db";

jest.mock("../../utils/db", () => ({ query: jest.fn() }));
jest.mock("../../middleware/auth", () => ({
  authMiddleware: (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!req.headers.authorization) return res.sendStatus(401);
    Object.assign(req, { user: { id: "owner" } });
    next();
  },
}));

const id = "c7e89045-404c-40ab-aeff-688edacda596";
const profile = { face_shape: "Oval", length: "medium", jaw: "moderate", spacing: "similar" };
const headers = { Authorization: "test", "Content-Type": "application/json" };
let server: Server;
let url: string;

beforeAll(async () => {
  const app = express();
  app.use(express.json(), router);
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  url = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
});
afterAll(() => { server.close(); });
beforeEach(() => { jest.clearAllMocks(); });

test("history requires authentication and the old upload endpoint is gone", async () => {
  expect((await fetch(url + "/history")).status).toBe(401);
  expect((await fetch(url + "/upload", { method: "POST", headers })).status).toBe(404);
  expect(query).not.toHaveBeenCalled();
});

test.each([{ image: "photo" }, { landmarks: [] }, { measurements: {} }, { score: 75 }, { jaw: "invalid" }])(
  "rejects non-summary fields or invalid values %j",
  async extra => {
    const res = await fetch(url + "/reports", { method: "POST", headers, body: JSON.stringify({ ...profile, ...extra }) });
    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  }
);

test("only categories are stored for the authenticated account", async () => {
  (query as jest.Mock).mockResolvedValueOnce({ rows: [{ id }] });
  const response = await fetch(url + "/reports", { method: "POST", headers, body: JSON.stringify(profile) });
  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ analysisId: id });
  expect(query).toHaveBeenCalledWith(expect.stringContaining("INSERT INTO"), ["owner", "Oval", JSON.stringify(profile)]);
});

test("reads are private and scoped by report and owner", async () => {
  (query as jest.Mock).mockResolvedValueOnce({ rows: [{ style_profile: profile }] });
  const res = await fetch(url + "/" + id, { headers });
  expect(query).toHaveBeenCalledWith(expect.stringContaining("user_id = $2"), [id, "owner"]);
  expect(res.headers.get("cache-control")).toContain("no-store");
  expect(await res.json()).toEqual({ success: true, analysisId: id, data: profile });
  (query as jest.Mock).mockResolvedValueOnce({ rows: [] });
  expect((await fetch(url + "/" + id, { headers })).status).toBe(404);
});

test("delete requires a session and a valid report ID", async () => {
  expect((await fetch(url + "/" + id, { method: "DELETE" })).status).toBe(401);
  expect((await fetch(url + "/bad-id", { method: "DELETE", headers })).status).toBe(404);
  expect(query).not.toHaveBeenCalled();
});

test("delete scopes a single summary to its owner and hides missing or foreign IDs", async () => {
  (query as jest.Mock).mockResolvedValueOnce({ rowCount: 1 }).mockResolvedValueOnce({ rowCount: 0 });
  const remove = () => fetch(url + "/" + id, { method: "DELETE", headers });
  expect((await remove()).status).toBe(204);
  expect(query).toHaveBeenCalledWith(
    expect.stringContaining("WHERE id = $1 AND user_id = $2 AND style_profile IS NOT NULL"), [id, "owner"]);
  expect((await remove()).status).toBe(404);
});
