import { createServerFn } from "@tanstack/react-start";
import { advisorInput } from "./advisor";

export const recommendProducts = createServerFn({ method: "POST" })
  .inputValidator((input) => advisorInput.parse(input))
  .handler(async ({ data }) => {
    const { recommend } = await import("./advisor.server");
    return recommend(data);
  });
