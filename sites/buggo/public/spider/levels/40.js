// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 40,
  "name": "Cave Master",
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
    },
    {
      "id": "rock",
      "type": "FallingRock",
      "position": [
        -2,
        3.5
      ],
      "role": "weight",
      "radius": 0.35
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        1.703361737768949,
        5.300589159099991
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2,
        6.25
      ],
      "length": 2.66,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        2,
        6.25
      ],
      "length": 2.66,
      "type": "distance"
    },
    {
      "id": "middle",
      "body": "fly",
      "anchor": [
        0,
        6.3
      ],
      "length": 1.8,
      "type": "fragile",
      "breakAfter": 0.3
    },
    {
      "id": "rock-thread",
      "body": "rock",
      "anchor": [
        -2,
        6.3
      ],
      "length": 2.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "hook",
      "type": "AutomaticAnchor",
      "position": [
        1.5,
        4
      ],
      "range": 1.3,
      "after": 0.5,
      "ropeType": "fragile"
    },
    {
      "id": "bubble",
      "type": "FloatingBubble",
      "position": [
        2,
        2.7
      ],
      "radius": 0.8,
      "lift": 18
    },
    {
      "id": "crystal",
      "type": "CrystalObstacle",
      "position": [
        -0.9,
        2
      ],
      "w": 0.5,
      "h": 1.2
    }
  ],
  "stars": [
    [
      0.70514,
      3.79518
    ],
    [
      1.26165,
      2.72235
    ],
    [
      1.6918,
      3.65585
    ]
  ],
  "hint": "Dọn đá, chuyển neo, rồi dùng bong bóng để lên cao.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "rock-thread",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 40
      },
      {
        "kind": "pop",
        "id": "bubble",
        "tick": 110
      }
    ],
    "durationTicks": 116,
    "expectedEvents": [
      "ropeBreak:middle",
      "attach:auto-hook",
      "bubble:bubble",
      "pop:bubble"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.703361737768949,
    5.300589159099991
  ],
  "optimalCuts": 3,
  "special": true,
  "difficulty": "Expert"
};
