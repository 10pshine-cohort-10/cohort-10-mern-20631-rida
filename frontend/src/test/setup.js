import { TextDecoder, TextEncoder } from "util";
import "@testing-library/jest-dom";

// react-router needs these in the jsdom environment
Object.assign(globalThis, { TextEncoder, TextDecoder });
