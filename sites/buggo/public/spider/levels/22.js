// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 22,
  "name": "Chạm nút mở cửa",
  "hint": "Đu qua nút bên cạnh rồi cắt tơ cuối. Nút mở cửa phía dưới.",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
  "roundSeconds": 20,
  "gravity": [
    0,
    -4.8
  ],
  "difficulty": "Hard",
  "contentVersion": "warehouse-v2",
  "special": false,
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        -1.3,
        5.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.1751953511117037,
        1.758444407124381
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
        7
      ],
      "length": 1.9849433241279208,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -2.2,
        7
      ],
      "length": 2.0492855684535902,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "switch",
      "type": "PressureSwitch",
      "position": [
        -0.65,
        4.9
      ],
      "w": 0.7,
      "h": 0.65,
      "activates": [
        "door"
      ]
    },
    {
      "id": "door",
      "type": "MovingDoor",
      "position": [
        0.6,
        2.8
      ],
      "w": 3,
      "h": 0.25,
      "requires": "switch",
      "offset": [
        3.4,
        0
      ],
      "openSpeed": 2
    }
  ],
  "stars": [
    [
      -0.90374,
      5.23273
    ],
    [
      -0.32202,
      5.04135
    ],
    [
      0.20771,
      4.77925
    ]
  ],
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
        "tick": 60
      }
    ],
    "durationTicks": 123,
    "verifiedStars": 3,
    "expectedEvents": [
      "switch:switch"
    ]
  },
  "optimalCuts": 2,
  "prey": [
    -1.3,
    5.5
  ],
  "target": [
    2.1751953511117037,
    1.758444407124381
  ]
};
