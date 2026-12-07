// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 6,
  "name": "Leaf Detour",
  "world": 1,
  "chapter": 1,
  "worldName": "Khu vườn xanh",
  "worldTone": "#79b86b",
  "environment": "garden",
  "roundSeconds": 20,
  "gravity": [
    0,
    -10.8
  ],
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        -0.45,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -1.5520629492942826,
        2.298127557917976
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.45,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "leaf",
      "type": "LeafPlatform",
      "position": [
        0,
        3.1
      ],
      "w": 1.8,
      "h": 0.16,
      "rotation": 0.42
    }
  ],
  "stars": [
    [
      -0.45,
      4.00365
    ],
    [
      -0.45,
      3.39658
    ],
    [
      -0.78522,
      2.99039
    ]
  ],
  "hint": "Chiếc lá nghiêng sẽ dẫn ruồi sang bên trái.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 52,
    "expectedEvents": [
      "platform:leaf"
    ],
    "verifiedStars": 3
  },
  "prey": [
    -0.45,
    4.5
  ],
  "target": [
    -1.5520629492942826,
    2.298127557917976
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Easy"
};
