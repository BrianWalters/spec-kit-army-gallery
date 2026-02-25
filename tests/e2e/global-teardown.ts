import fs from "node:fs";
import { TEST_DB_PATH } from "./global-setup.js";

export default function globalTeardown() {
  for (const suffix of ["", "-shm", "-wal"]) {
    const file = TEST_DB_PATH + suffix;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }
}
