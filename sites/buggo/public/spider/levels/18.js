// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 18,
  "name": "Spore Updraft",
  "world": 2,
  "chapter": 2,
  "worldName": "Rừng nấm",
  "worldTone": "#9b7ac9",
  "environment": "forest",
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
        0,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.3995178770990603,
        5.432208379897806
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "draft",
      "type": "SporeDraft",
      "position": [
        0,
        3
      ],
      "w": 3.6,
      "h": 5.6,
      "force": [
        1.8,
        15
      ]
    }
  ],
  "stars": [
    [
      0.0505,
      4.61783
    ],
    [
      0.11205,
      4.76145
    ],
    [
      0.1839,
      4.92911
    ]
  ],
  "hint": "Luồng bào tử nâng ruồi lên và đẩy nhẹ sang bên.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 32,
    "expectedEvents": [
      "wind:draft"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0.3995178770990603,
    5.432208379897806
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Normal"
};
