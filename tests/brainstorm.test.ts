import { describe, expect, it } from "vitest";
import { bubbleSize, bubbleTone, cloudOrder, withVotes, type Idea } from "@/features/brainstorm/model";

const idea = (id: string): Idea => ({ id, title: id, details: "", tag: "", status: "aberta", mission_id: null, created_by: null, created_at: "" });

describe("brainstorm", () => {
  it("calcula média, número de votos e o meu voto", () => {
    const [v] = withVotes([idea("a")], [{ idea_id: "a", profile_id: "eu", score: 4 }, { idea_id: "a", profile_id: "x", score: 3 }, { idea_id: "b", profile_id: "x", score: 1 }], "eu");
    expect(v).toMatchObject({ average: 3.5, votes: 2, mine: 4 });
    expect(withVotes([idea("c")], [], "eu")[0]).toMatchObject({ average: null, votes: 0, mine: null });
  });

  it("bolha cresce com nota e votos; cor segue a viabilidade", () => {
    expect(bubbleSize({ average: null, votes: 0 })).toBe(2);
    expect(bubbleSize({ average: 1, votes: 1 })).toBe(1);
    expect(bubbleSize({ average: 5, votes: 4 })).toBe(4);
    expect(bubbleSize({ average: 4, votes: 1 })).toBe(3);
    expect([null, 2, 3, 4.5].map(bubbleTone)).toEqual(["nova", "baixa", "media", "alta"]);
  });

  it("ordem da nuvem é estável", () => {
    const items = ["x1", "y2", "z3", "w4"].map(idea);
    expect(cloudOrder(items).map((i) => i.id)).toEqual(cloudOrder([...items].reverse()).map((i) => i.id));
  });
});
