// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 44,
  "name": "Ant Carriers",
  "world": 5,
  "chapter": 5,
  "worldName": "Vương quốc côn trùng",
  "worldTone": "#e2a84b",
  "environment": "kingdom",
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
        -0.3674584788751055,
        2.8362645229977295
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
      "id": "ants",
      "type": "AntCarrier",
      "position": [
        0,
        2.5
      ],
      "w": 2,
      "h": 0.2,
      "motion": {
        "x": 1.2,
        "y": 0.2,
        "speed": 1.6
      }
    }
  ],
  "stars": [
    [
      0,
      4.05642
    ],
    [
      0,
      3.47574
    ],
    [
      0,
      2.95703
    ]
  ],
  "hint": "Kiến đang chở bệ. Đáp lên bệ để đi cùng chúng.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 84,
    "expectedEvents": [
      "platform:ants"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    -0.3674584788751055,
    2.8362645229977295
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Master"
};
