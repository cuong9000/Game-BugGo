// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 27,
  "name": "Counterweight Lift",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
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
    },
    {
      "id": "counter",
      "type": "Counterweight",
      "position": [
        3.2,
        5
      ],
      "role": "weight",
      "radius": 0.26
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.421039721107007,
        2.83252601591635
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
    },
    {
      "id": "weight",
      "body": "counter",
      "anchor": [
        3.2,
        6.5
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "lift",
      "type": "MovingPlatform",
      "position": [
        0,
        1.6
      ],
      "w": 2.2,
      "h": 0.22,
      "linkWeight": "counter",
      "linkY": 0.7,
      "linkX": 0.3
    },
    {
      "id": "pulley",
      "type": "Pulley",
      "position": [
        3.2,
        6.5
      ]
    }
  ],
  "stars": [
    [
      0,
      3.82769
    ],
    [
      0,
      2.95703
    ],
    [
      0,
      1.98313
    ]
  ],
  "hint": "Thả ruồi lên bệ, rồi cắt tơ giữ đối trọng.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "weight",
        "tick": 65
      }
    ],
    "durationTicks": 91,
    "expectedEvents": [
      "platform:lift",
      "pulley:lift"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0.421039721107007,
    2.83252601591635
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Hard"
};
