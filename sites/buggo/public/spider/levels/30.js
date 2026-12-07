// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 30,
  "name": "Warehouse Assembly",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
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
      "id": "counter",
      "type": "Counterweight",
      "position": [
        -3,
        5
      ],
      "role": "weight",
      "radius": 0.25
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        1.7311241092588299,
        5.21938623027083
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
    },
    {
      "id": "weight",
      "body": "counter",
      "anchor": [
        -3,
        6.5
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "belt",
      "type": "ConveyorBelt",
      "position": [
        0,
        1.9
      ],
      "w": 2.5,
      "h": 0.2,
      "speed": 1.5,
      "linkWeight": "counter",
      "linkY": 0.3
    },
    {
      "id": "pulley",
      "type": "Pulley",
      "position": [
        -3,
        6.5
      ]
    },
    {
      "id": "switch",
      "type": "PressureSwitch",
      "position": [
        1,
        2.7
      ],
      "w": 0.6,
      "h": 1.6,
      "activates": [
        "door",
        "fan"
      ]
    },
    {
      "id": "door",
      "type": "MovingDoor",
      "position": [
        2.3,
        2.2
      ],
      "w": 0.7,
      "h": 0.25,
      "requires": "switch",
      "offset": [
        2.5,
        0
      ],
      "openSpeed": 3
    },
    {
      "id": "fan",
      "type": "WindFan",
      "position": [
        2,
        3
      ],
      "w": 2.5,
      "h": 4,
      "force": [
        -1,
        0
      ],
      "requires": "switch"
    },
    {
      "id": "spring",
      "type": "Spring",
      "position": [
        2.5,
        1.5
      ],
      "w": 2,
      "h": 0.18,
      "boost": 7
    },
    {
      "id": "gear",
      "type": "RotatingGear",
      "position": [
        -2.3,
        3
      ],
      "radius": 0.45,
      "spin": 2
    }
  ],
  "stars": [
    [
      0,
      2.33377
    ],
    [
      1.28887,
      4.33024
    ],
    [
      1.72504,
      2.06754
    ]
  ],
  "hint": "Đối trọng nâng băng chuyền. Đợi công tắc mở lối tới lò xo.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "weight",
        "tick": 30
      }
    ],
    "durationTicks": 167,
    "expectedEvents": [
      "platform:belt",
      "pulley:belt",
      "switch:switch",
      "wind:fan",
      "bounce:spring"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.7311241092588299,
    5.21938623027083
  ],
  "optimalCuts": 2,
  "special": true,
  "difficulty": "Hard"
};
