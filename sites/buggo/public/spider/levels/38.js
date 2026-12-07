// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 38,
  "name": "Floating Bubble",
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
        5.956177461652835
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
      "id": "bubble",
      "type": "FloatingBubble",
      "position": [
        0,
        3.1
      ],
      "radius": 0.55,
      "lift": 18
    }
  ],
  "stars": [
    [
      0,
      3.42279
    ],
    [
      0,
      2.73993
    ],
    [
      0,
      4.1709
    ]
  ],
  "hint": "Cắt tơ, để bong bóng nâng ruồi rồi chạm bong bóng để thả.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "pop",
        "id": "bubble",
        "tick": 110
      }
    ],
    "durationTicks": 117,
    "expectedEvents": [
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
    0,
    5.956177461652835
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Expert"
};
