// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 34,
  "name": "Elastic Silk",
  "world": 4,
  "chapter": 4,
  "worldName": "Hang động tơ nhện",
  "worldTone": "#6f83bd",
  "environment": "cave",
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
        0,
        1.2926318223652176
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
      "length": 1.1,
      "type": "elastic",
      "stiffness": 30,
      "damping": 0.7
    }
  ],
  "objects": [],
  "stars": [
    [
      0,
      4.89743
    ],
    [
      0,
      3.87011
    ],
    [
      0,
      2.75573
    ]
  ],
  "hint": "Tơ xanh có lực đàn hồi. Quan sát hướng vận tốc trước khi cắt.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 30
      }
    ],
    "durationTicks": 82,
    "expectedEvents": [
      "elastic:a"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    1.2926318223652176
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Expert"
};
