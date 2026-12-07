// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 39,
  "name": "Silk Combination",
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
        2.604340983666009,
        3.1545509559584426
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
      "breakAfter": 0.4
    }
  ],
  "objects": [
    {
      "id": "hook",
      "type": "AutomaticAnchor",
      "position": [
        1,
        4.2
      ],
      "range": 1.2,
      "after": 0.6,
      "ropeType": "elastic",
      "stiffness": 36
    }
  ],
  "stars": [
    [
      0.05233,
      3.33869
    ],
    [
      0.88846,
      2.30706
    ],
    [
      1.96022,
      3.22346
    ]
  ],
  "hint": "Chờ tơ cũ tự đứt, neo đàn hồi sẽ bắt ruồi. Cắt tơ mới đúng lúc.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "auto-hook",
        "tick": 100
      }
    ],
    "durationTicks": 136,
    "expectedEvents": [
      "ropeBreak:a",
      "attach:auto-hook",
      "elastic:auto-hook"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    2.604340983666009,
    3.1545509559584426
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Expert"
};
