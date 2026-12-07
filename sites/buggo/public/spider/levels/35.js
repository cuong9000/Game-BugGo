// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 35,
  "name": "Fragile Thread",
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
        1.2730767900453426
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
      "type": "fragile",
      "breakAfter": 0.6
    }
  ],
  "objects": [],
  "stars": [
    [
      0,
      3.91898
    ],
    [
      0,
      3.1859
    ],
    [
      0,
      2.38969
    ]
  ],
  "hint": "Sợi tơ mỏng sẽ tự đứt sau một lúc.",
  "solution": {
    "actions": [],
    "durationTicks": 80,
    "expectedEvents": [
      "ropeBreak:a"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    1.2730767900453426
  ],
  "optimalCuts": 0,
  "special": false,
  "difficulty": "Expert"
};
