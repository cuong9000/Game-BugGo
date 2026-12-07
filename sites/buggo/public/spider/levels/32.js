// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 32,
  "name": "Automatic Hook",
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
        2.6079602556037265,
        2.4338558669505783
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
      "id": "hook",
      "type": "AutomaticAnchor",
      "position": [
        1.1,
        4.3
      ],
      "range": 1.3,
      "after": 0.1
    }
  ],
  "stars": [
    [
      0.31908,
      3.50918
    ],
    [
      1.53082,
      3.27549
    ],
    [
      2.35395,
      4.17319
    ]
  ],
  "hint": "Neo tự động bắt ruồi khi đi vào vùng sáng. Cắt tơ mới để đi tiếp.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "auto-hook",
        "tick": 60
      }
    ],
    "durationTicks": 104,
    "expectedEvents": [
      "attach:auto-hook"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    2.6079602556037265,
    2.4338558669505783
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Expert"
};
