import request from "supertest";
import { expect } from "chai";
import app from "../src/app.js";
import Note from "../src/models/Note.js";
import User from "../src/models/User.js";
import { bearer, registerUser } from "./helpers/auth.js";

const OTHER_USER = { email: "other@example.com" };
const MISSING_ID = "64b7f0f0f0f0f0f0f0f0f0f0";

/**
 * Creates a note through the API.
 * @param {string} token
 * @param {Record<string, unknown>} body
 * @returns {Promise<import("supertest").Response>}
 */
const createNote = (token, body) =>
  request(app).post("/api/notes").set(bearer(token)).send(body);

describe("Notes API", () => {
  beforeEach(() => Promise.all([User.deleteMany({}), Note.deleteMany({})]));

  describe("authentication", () => {
    it("rejects requests without a token", () =>
      request(app)
        .get("/api/notes")
        .then((res) => {
          expect(res.status).to.equal(401);
        }));
  });

  describe("POST /api/notes", () => {
    it("creates a note", () =>
      registerUser()
        .then((token) =>
          createNote(token, {
            title: "  First note  ",
            content: "<p>Hello</p>",
          }),
        )
        .then((res) => {
          expect(res.status).to.equal(201);
          expect(res.body.note.title).to.equal("First note");
          expect(res.body.note.content).to.equal("<p>Hello</p>");
          expect(res.body.note).to.have.property("id");
        }));

    it("strips unsafe HTML from the content", () =>
      registerUser()
        .then((token) =>
          createNote(token, {
            title: "XSS",
            content: "<p>Hi</p><script>alert(1)</script>",
          }),
        )
        .then((res) => {
          expect(res.status).to.equal(201);
          expect(res.body.note.content).to.equal("<p>Hi</p>");
        }));

    it("rejects a missing title", () =>
      registerUser()
        .then((token) => createNote(token, { content: "no title" }))
        .then((res) => {
          expect(res.status).to.equal(400);
        }));

    it("rejects a title longer than 200 characters", () =>
      registerUser()
        .then((token) => createNote(token, { title: "a".repeat(201) }))
        .then((res) => {
          expect(res.status).to.equal(400);
        }));

    it("rejects content longer than 50000 characters", () =>
      registerUser()
        .then((token) =>
          createNote(token, { title: "Big", content: "a".repeat(50001) }),
        )
        .then((res) => {
          expect(res.status).to.equal(400);
        }));
  });

  describe("GET /api/notes", () => {
    it("lists only the user's notes, newest first", () =>
      Promise.all([registerUser(), registerUser(OTHER_USER)])
        .then(([token, otherToken]) =>
          createNote(token, { title: "First" })
            .then(() => createNote(token, { title: "Second" }))
            .then(() => createNote(otherToken, { title: "Not mine" }))
            .then(() => request(app).get("/api/notes").set(bearer(token))),
        )
        .then((res) => {
          expect(res.status).to.equal(200);
          expect(res.body.notes.map((note) => note.title)).to.deep.equal([
            "Second",
            "First",
          ]);
        }));

    it("returns an empty list for a new user", () =>
      registerUser()
        .then((token) => request(app).get("/api/notes").set(bearer(token)))
        .then((res) => {
          expect(res.status).to.equal(200);
          expect(res.body.notes).to.deep.equal([]);
        }));
  });

  describe("GET /api/notes/:id", () => {
    it("returns the note", () =>
      registerUser()
        .then((token) =>
          createNote(token, { title: "Mine" }).then((created) =>
            request(app)
              .get(`/api/notes/${created.body.note.id}`)
              .set(bearer(token)),
          ),
        )
        .then((res) => {
          expect(res.status).to.equal(200);
          expect(res.body.note.title).to.equal("Mine");
        }));

    it("returns 400 for an invalid id", () =>
      registerUser()
        .then((token) => request(app).get("/api/notes/123").set(bearer(token)))
        .then((res) => {
          expect(res.status).to.equal(400);
        }));

    it("returns 404 for a note that does not exist", () =>
      registerUser()
        .then((token) =>
          request(app).get(`/api/notes/${MISSING_ID}`).set(bearer(token)),
        )
        .then((res) => {
          expect(res.status).to.equal(404);
        }));

    it("returns 404 for another user's note", () =>
      Promise.all([registerUser(), registerUser(OTHER_USER)])
        .then(([token, otherToken]) =>
          createNote(token, { title: "Private" }).then((created) =>
            request(app)
              .get(`/api/notes/${created.body.note.id}`)
              .set(bearer(otherToken)),
          ),
        )
        .then((res) => {
          expect(res.status).to.equal(404);
        }));
    it("returns 400 for a malformed URL parameter", () =>
      registerUser()
        .then((token) =>
          request(app).get("/api/notes/%E0%A4%A").set(bearer(token)),
        )
        .then((res) => {
          expect(res.status).to.equal(400);
        }));
  });

  describe("PATCH /api/notes/:id", () => {
    it("updates the title and content", () =>
      registerUser()
        .then((token) =>
          createNote(token, { title: "Old" }).then((created) =>
            request(app)
              .patch(`/api/notes/${created.body.note.id}`)
              .set(bearer(token))
              .send({ title: "New", content: "<p>Updated</p>" }),
          ),
        )
        .then((res) => {
          expect(res.status).to.equal(200);
          expect(res.body.note.title).to.equal("New");
          expect(res.body.note.content).to.equal("<p>Updated</p>");
        }));

    it("rejects an empty update with 400", () =>
      registerUser()
        .then((token) =>
          createNote(token, { title: "Note" }).then((created) =>
            request(app)
              .patch(`/api/notes/${created.body.note.id}`)
              .set(bearer(token))
              .send({}),
          ),
        )
        .then((res) => {
          expect(res.status).to.equal(400);
        }));

    it("rejects a blank title with 400", () =>
      registerUser()
        .then((token) =>
          createNote(token, { title: "Note" }).then((created) =>
            request(app)
              .patch(`/api/notes/${created.body.note.id}`)
              .set(bearer(token))
              .send({ title: "   " }),
          ),
        )
        .then((res) => {
          expect(res.status).to.equal(400);
        }));

    it("returns 404 when updating another user's note", () =>
      Promise.all([registerUser(), registerUser(OTHER_USER)])
        .then(([token, otherToken]) =>
          createNote(token, { title: "Private" }).then((created) =>
            request(app)
              .patch(`/api/notes/${created.body.note.id}`)
              .set(bearer(otherToken))
              .send({ title: "Hijacked" }),
          ),
        )
        .then((res) => {
          expect(res.status).to.equal(404);
        }));
  });

  describe("DELETE /api/notes/:id", () => {
    it("deletes the note", () =>
      registerUser()
        .then((token) =>
          createNote(token, { title: "Temp" }).then((created) => {
            const url = `/api/notes/${created.body.note.id}`;
            return request(app)
              .delete(url)
              .set(bearer(token))
              .then((res) => {
                expect(res.status).to.equal(200);
                return request(app).get(url).set(bearer(token));
              });
          }),
        )
        .then((res) => {
          expect(res.status).to.equal(404);
        }));

    it("returns 404 when deleting another user's note", () =>
      Promise.all([registerUser(), registerUser(OTHER_USER)])
        .then(([token, otherToken]) =>
          createNote(token, { title: "Private" }).then((created) =>
            request(app)
              .delete(`/api/notes/${created.body.note.id}`)
              .set(bearer(otherToken)),
          ),
        )
        .then((res) => {
          expect(res.status).to.equal(404);
        }));
  });
});
