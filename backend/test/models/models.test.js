import mongoose from "mongoose";
import { expect } from "chai";
import Note from "../../src/models/Note.js";
import User from "../../src/models/User.js";

const userData = {
  name: "Model User",
  email: "model@example.com",
  password: "123456",
};

describe("Models", () => {
  beforeEach(() => Promise.all([User.deleteMany({}), Note.deleteMany({})]));

  describe("User", () => {
    it("requires name, email and password", () => {
      const error = new User({}).validateSync();
      expect(error.errors).to.have.keys("name", "email", "password");
    });

    it("hashes the password on save", () =>
      User.create(userData)
        .then((created) => User.findById(created._id).select("+password"))
        .then((user) => {
          expect(user.password).to.not.equal(userData.password);
          expect(user.password).to.match(/^\$2[aby]\$/);
        }));

    it("compares passwords correctly", () =>
      User.create(userData)
        .then((created) => User.findById(created._id).select("+password"))
        .then((user) =>
          Promise.all([
            user.comparePassword("123456"),
            user.comparePassword("wrong"),
          ]),
        )
        .then(([correct, wrong]) => {
          expect(correct).to.equal(true);
          expect(wrong).to.equal(false);
        }));

    it("hides the password by default", () =>
      User.create(userData)
        .then((created) => User.findById(created._id))
        .then((user) => {
          expect(user.password).to.equal(undefined);
        }));

    it("enforces unique emails", () =>
      User.create(userData)
        .then(() => User.create(userData))
        .then(
          () => {
            throw new Error("Expected a duplicate key error");
          },
          (err) => {
            expect(err.code).to.equal(11000);
          },
        ));
  });

  describe("Note", () => {
    it("requires a title and an owner", () => {
      const error = new Note({}).validateSync();
      expect(error.errors).to.have.keys("title", "user");
    });

    it("rejects a title longer than 200 characters", () => {
      const note = new Note({
        title: "a".repeat(201),
        user: new mongoose.Types.ObjectId(),
      });
      expect(note.validateSync().errors).to.have.property("title");
    });

    it("defaults content to an empty string", () => {
      const note = new Note({
        title: "Hi",
        user: new mongoose.Types.ObjectId(),
      });
      expect(note.content).to.equal("");
    });
  });
});
