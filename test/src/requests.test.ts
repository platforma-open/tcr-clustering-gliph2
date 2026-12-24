import { awaitStableState, tplTest } from "@platforma-sdk/test";
import { deepStrictEqual } from "node:assert";
import { resolve } from "node:path";

tplTest.skipIf(!process.env.PL_ADDRESS)(
  "clustering retries double the floor and the worker-adjusted request only on supported queues",
  async ({ helper }) => {
    const result = await helper.renderTemplate(
      false,
      {
        type: "from-file",
        path: resolve(
          import.meta.dirname,
          "../../workflow/dist/tengo/tpl/test.requests.test.plj.gz",
        ),
      },
      ["attempts"],
      () => ({}),
    );
    const attempts = await awaitStableState(
      result.computeOutput("attempts", (a) => a?.getDataAsJson()),
      30000,
    );
    const GiB = 2 ** 30;
    const base = 4 * GiB + 600001 * 59486;
    const large = Math.ceil((base * 13) / 5);
    const maximum = Math.ceil((base * 38) / 5);
    deepStrictEqual(attempts, {
      floor: [32, 64, 128].map((gib) => gib * GiB),
      large: [large, 2 * large, 4 * large],
      maximum: [maximum, 2 * maximum, 4 * maximum],
      unsupported: [large],
    });
  },
);
