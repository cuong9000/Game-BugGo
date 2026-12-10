// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 30,
  "name": "Ca cuối trong nhà kho",
  "hint": "Thả đối trọng mở đường và hòn đá bật nút. Đợi điện tắt rồi mới thả ruồi.",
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
  "special": true,
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        0,
        5.8
      ]
    },
    {
      "id": "counterweight",
      "type": "Counterweight",
      "role": "weight",
      "position": [
        -2.6,
        5.5
      ],
      "radius": 0.24
    },
    {
      "id": "rock",
      "type": "FallingRock",
      "role": "weight",
      "position": [
        2.6,
        5.5
      ],
      "radius": 0.24
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0,
        1.1993525499260564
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
        7.3
      ],
      "length": 1.5,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
        7.4
      ],
      "length": 2.088854381999832,
      "type": "distance"
    },
    {
      "id": "counterweight-rope",
      "body": "counterweight",
      "anchor": [
        -2.6,
        7
      ],
      "length": 1.5,
      "type": "distance"
    },
    {
      "id": "rock-rope",
      "body": "rock",
      "anchor": [
        2.6,
        7
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "pulley",
      "type": "Pulley",
      "position": [
        -2.6,
        7
      ]
    },
    {
      "id": "lift-bar",
      "type": "WoodenBlock",
      "position": [
        0,
        4
      ],
      "w": 2.5,
      "h": 0.25,
      "linkWeight": "counterweight",
      "linkX": -1,
      "linkY": 0
    },
    {
      "id": "rock-switch",
      "type": "PressureSwitch",
      "position": [
        2.6,
        3
      ],
      "w": 0.8,
      "h": 0.2,
      "activates": [
        "door"
      ]
    },
    {
      "id": "door",
      "type": "MovingDoor",
      "position": [
        0,
        2.7
      ],
      "w": 3,
      "h": 0.25,
      "requires": "rock-switch",
      "offset": [
        3.4,
        0
      ],
      "openSpeed": 2
    },
    {
      "id": "electric",
      "type": "ElectricTrap",
      "position": [
        0,
        1.9
      ],
      "w": 2,
      "h": 0.2,
      "period": 3,
      "warningSeconds": 0.4,
      "activeSeconds": 1,
      "phase": 0.5
    }
  ],
  "stars": [
    [
      0,
      5.30959
    ],
    [
      0,
      4.68139
    ],
    [
      0,
      1.92318
    ]
  ],
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "counterweight-rope",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "rock-rope",
        "tick": 25
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 80
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 155
      }
    ],
    "durationTicks": 234,
    "verifiedStars": 3,
    "expectedEvents": [
      "pulley:lift-bar",
      "switch:rock-switch"
    ]
  },
  "optimalCuts": 4,
  "prey": [
    0,
    5.8
  ],
  "target": [
    0,
    1.1993525499260564
  ]
};
