// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 20,
  "name": "Bản hòa tấu rừng nấm",
  "world": 2,
  "chapter": 2,
  "worldName": "Rừng nấm kỳ bí",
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
        1.133429520050882,
        5.877370554406104
      ],
      "radius": 0.6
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
      "length": 1.7999999999999998,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
        6.4
      ],
      "length": 2.3615528128088306,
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
    },
    {
      "id": "fan",
      "type": "WindFan",
      "position": [
        0.8,
        3.4
      ],
      "w": 4,
      "h": 5.6,
      "force": [
        0.8,
        0
      ]
    },
    {
      "id": "m1",
      "type": "MushroomBouncePad",
      "position": [
        0.8,
        2
      ],
      "w": 2.4,
      "h": 0.18,
      "boost": 7,
      "restitution": 0.7
    }
  ],
  "stars": [
    [
      0.09173,
      4.15687
    ],
    [
      0.3122,
      2.85934
    ],
    [
      0.71982,
      3.35529
    ]
  ],
  "hint": "Thả ruồi vào bóng, chạm để mở đường. Gió đưa ruồi đến nấm bật cuối cùng.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "b",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 12
      },
      {
        "kind": "pop",
        "id": "bubble",
        "tick": 100
      }
    ],
    "durationTicks": 172,
    "verifiedStars": 3,
    "expectedEvents": [
      "bubble:bubble",
      "pop:bubble",
      "wind:fan",
      "bounce:m1"
    ]
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.133429520050882,
    5.877370554406104
  ],
  "optimalCuts": 2,
  "special": true,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
