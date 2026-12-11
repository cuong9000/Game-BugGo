// Authored Hard campaign v3; offline3star proof and timing probes recorded.
export default [
  {
    "id": 11,
    "name": "Chiếc nấm đầu tiên",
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
          -0.65,
          5.3011373055515545
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -0.2292036732051035
        }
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
        "id": "m1",
        "type": "MushroomBouncePad",
        "position": [
          0,
          2.2
        ],
        "w": 1.6,
        "h": 0.18,
        "boost": 9
      }
    ],
    "stars": [
      [
        0,
        4.00365
      ],
      [
        0,
        3.47574
      ],
      [
        0,
        3.0059
      ]
    ],
    "hint": "Cắt tơ phụ trước, rồi thả ruồi xuống nấm. Nấm sẽ bật ruồi lên nhện. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
        }
      ],
      "durationTicks": 60,
      "verifiedStars": 3,
      "expectedEvents": [
        "bounce:m1"
      ]
    },
    "prey": [
      0,
      4.5
    ],
    "target": [
      -0.65,
      5.3011373055515545
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.6
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.7666666666666666
      },
      {
        "index": 2,
        "from": 0,
        "until": 2.8833333333333337
      }
    ]
  },
  {
    "id": 12,
    "name": "Hai nhịp bật",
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
          -0.8,
          4.5
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          1.75593193552904,
          5.044347751791933
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -5.170796326794896
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          -0.8,
          6.3
        ],
        "length": 1.7999999999999998,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -1.6,
          6.4
        ],
        "length": 2.3615528128088306,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "m1",
        "type": "MushroomBouncePad",
        "position": [
          -0.8,
          2.2
        ],
        "w": 1.2,
        "h": 0.18,
        "boost": 1.5,
        "rotation": -0.12,
        "restitution": 0.8
      },
      {
        "id": "m2",
        "type": "MushroomBouncePad",
        "position": [
          1.3,
          3.1
        ],
        "w": 1.6,
        "h": 0.18,
        "boost": 6,
        "restitution": 0.8
      }
    ],
    "stars": [
      [
        -0.8,
        4.00365
      ],
      [
        -0.20552,
        4.114
      ],
      [
        0.9092,
        3.95217
      ]
    ],
    "hint": "Quan sát hai mũ nấm. Thả ruồi để bật liên tiếp qua cả hai. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
        }
      ],
      "durationTicks": 120,
      "verifiedStars": 3,
      "expectedEvents": [
        "bounce:m1",
        "bounce:m2"
      ]
    },
    "prey": [
      -0.8,
      4.5
    ],
    "target": [
      1.75593193552904,
      5.044347751791933
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.6
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.316666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.116666666666667
      }
    ]
  },
  {
    "id": 13,
    "name": "Làn gió ngang",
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
          4.6
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          1.39098081199195,
          1.1643789471249073
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -3.2507963267948967
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          0,
          6.3999999999999995
        ],
        "length": 1.7999999999999998,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -0.8,
          6.5
        ],
        "length": 2.3615528128088306,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "crosswind",
        "type": "WindFan",
        "position": [
          0,
          2.8
        ],
        "w": 5,
        "h": 3.2,
        "force": [
          4,
          0
        ]
      }
    ],
    "stars": [
      [
        0.02521,
        4.10365
      ],
      [
        0.15493,
        3.41449
      ],
      [
        0.45468,
        2.20289
      ]
    ],
    "hint": "Cắt tơ và để làn gió đưa ruồi sang phải qua những ngôi sao. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
        }
      ],
      "durationTicks": 56,
      "verifiedStars": 3,
      "expectedEvents": [
        "wind:crosswind"
      ]
    },
    "prey": [
      0,
      4.6
    ],
    "target": [
      1.39098081199195,
      1.1643789471249073
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.6
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.816666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 3.0333333333333337
      }
    ]
  },
  {
    "id": 14,
    "name": "Khi quạt đổi chỗ",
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
          2.6195460893595266,
          2.4934926342368082
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -5.320796326794897
        }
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
        "id": "east",
        "type": "WindFan",
        "position": [
          -1.5,
          4
        ],
        "w": 1.4,
        "h": 5,
        "force": [
          4,
          0
        ],
        "motion": {
          "x": 2,
          "speed": 1.5
        }
      },
      {
        "id": "west",
        "type": "WindFan",
        "position": [
          1.5,
          4
        ],
        "w": 1.4,
        "h": 5,
        "force": [
          -4,
          0
        ],
        "motion": {
          "x": -2,
          "speed": 1.5,
          "phase": 1.4
        }
      }
    ],
    "stars": [
      [
        0.33682,
        4.55381
      ],
      [
        0.9738,
        4.37024
      ],
      [
        1.48963,
        3.44924
      ]
    ],
    "hint": "Hai vùng gió di chuyển qua lại. Chờ gió đổi hướng tại ruồi rồi mới cắt tơ chính. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
          "tick": 90
        }
      ],
      "durationTicks": 125,
      "verifiedStars": 3,
      "expectedEvents": [
        "wind:east",
        "wind:west"
      ]
    },
    "prey": [
      0,
      4.5
    ],
    "target": [
      2.6195460893595266,
      2.4934926342368082
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 3.5
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.8333333333333335
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.15
      }
    ]
  },
  {
    "id": 15,
    "name": "Bóng nâng lên cao",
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
          -0.6,
          4.5
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -1.25,
          6.265180786242356
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -2.3292036732051034
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          -0.6,
          6.3
        ],
        "length": 1.7999999999999998,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -1.4,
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
          -0.6,
          3.1
        ],
        "radius": 0.55,
        "lift": 18
      }
    ],
    "stars": [
      [
        -0.6,
        4.00365
      ],
      [
        -0.6,
        2.46037
      ],
      [
        -0.6,
        5.26374
      ]
    ],
    "hint": "Thả ruồi vào bong bóng. Khi bóng đã nâng qua các sao, chạm để làm vỡ. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
          "tick": 122
        }
      ],
      "durationTicks": 130,
      "verifiedStars": 3,
      "expectedEvents": [
        "bubble:bubble",
        "pop:bubble"
      ]
    },
    "prey": [
      -0.6,
      4.5
    ],
    "target": [
      -1.25,
      6.265180786242356
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.6
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.0833333333333335
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.233333333333333
      }
    ]
  },
  {
    "id": 16,
    "name": "Bay qua vạt gai",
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
          0.7,
          4.7
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          0.04999999999999993,
          6.957563574297348
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -2.449203673205104
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          0.7,
          6.5
        ],
        "length": 1.7999999999999998,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -0.10000000000000009,
          6.6
        ],
        "length": 2.3615528128088292,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "bubble",
        "type": "FloatingBubble",
        "position": [
          0.7,
          3.3
        ],
        "radius": 0.55,
        "lift": 18
      },
      {
        "id": "spikes",
        "type": "SpikeTrap",
        "position": [
          0.7,
          2.25
        ],
        "w": 1.8,
        "h": 0.3
      }
    ],
    "stars": [
      [
        0.7,
        4.20365
      ],
      [
        0.7,
        2.69341
      ],
      [
        0.7,
        6.00911
      ]
    ],
    "hint": "Bong bóng giữ ruồi phía trên gai và nâng lên cao. Chạm bóng đúng lúc để tới nhện. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
          "tick": 126
        }
      ],
      "durationTicks": 134,
      "verifiedStars": 3,
      "expectedEvents": [
        "bubble:bubble",
        "pop:bubble"
      ]
    },
    "prey": [
      0.7,
      4.7
    ],
    "target": [
      0.04999999999999993,
      6.957563574297348
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.6
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.066666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.333333333333334
      }
    ]
  },
  {
    "id": 17,
    "name": "Mũ nấm dạo bước",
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
          4.6
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.6470857496141459,
          5.370737525536067
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -0.2292036732051035
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          0,
          6.3999999999999995
        ],
        "length": 1.7999999999999998,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -0.8,
          6.5
        ],
        "length": 2.3615528128088306,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "moving-cap",
        "type": "MovingMushroom",
        "position": [
          0,
          2.3
        ],
        "w": 2,
        "h": 0.18,
        "boost": 8,
        "motion": {
          "x": 0.7,
          "speed": 1.5
        }
      }
    ],
    "stars": [
      [
        0,
        4.10365
      ],
      [
        0,
        3.57574
      ],
      [
        0.00291,
        3.10023
      ]
    ],
    "hint": "Nấm đang đi qua lại. Quan sát trước khi thả ruồi lên mũ nấm. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
        }
      ],
      "durationTicks": 60,
      "verifiedStars": 3,
      "expectedEvents": [
        "bounce:moving-cap"
      ]
    },
    "prey": [
      0,
      4.6
    ],
    "target": [
      -0.6470857496141459,
      5.370737525536067
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.6
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.7666666666666666
      },
      {
        "index": 2,
        "from": 0,
        "until": 2.8833333333333337
      }
    ]
  },
  {
    "id": 18,
    "name": "Qua khe lá",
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
          -1.3,
          4.8
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          2.340604602671389,
          2.0506546000725843
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.26,
          "speed": 1.8,
          "phase": -3.9707963267948965
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          0,
          6.4
        ],
        "length": 2.0615528128088307,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -2.1,
          6.7
        ],
        "length": 2.3615528128088306,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "left-leaf",
        "type": "LeafPlatform",
        "position": [
          -0.6791946049578428,
          2.8
        ],
        "w": 4.041610790084315,
        "h": 0.22
      },
      {
        "id": "right-leaf",
        "type": "LeafPlatform",
        "position": [
          3.041610790084315,
          2.8
        ],
        "w": 1.8,
        "h": 0.22
      }
    ],
    "stars": [
      [
        -0.93099,
        4.56064
      ],
      [
        0.16159,
        4.33384
      ],
      [
        1.74432,
        2.97497
      ]
    ],
    "hint": "Lấy đà trên tơ trước khi cắt. Đưa ruồi qua khoảng trống giữa hai chiếc lá. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
          "tick": 45
        }
      ],
      "durationTicks": 80,
      "verifiedStars": 3,
      "expectedEvents": []
    },
    "prey": [
      -1.3,
      4.8
    ],
    "target": [
      2.340604602671389,
      2.0506546000725843
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.416666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.8833333333333337
      },
      {
        "index": 2,
        "from": 0,
        "until": 3.4333333333333336
      }
    ]
  },
  {
    "id": 19,
    "name": "Hai dòng gió ngược",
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
          4.7
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          1.0542896615563018,
          0.9761141626721995
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -3.3107963267948968
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          0,
          6.5
        ],
        "length": 1.7999999999999998,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -0.8,
          6.6
        ],
        "length": 2.3615528128088292,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "rightward",
        "type": "WindFan",
        "position": [
          -0.6,
          3
        ],
        "w": 2.8,
        "h": 2,
        "force": [
          4,
          0
        ]
      },
      {
        "id": "leftward",
        "type": "WindFan",
        "position": [
          1.45,
          1.9
        ],
        "w": 2.3,
        "h": 2,
        "force": [
          -4.5,
          0
        ]
      }
    ],
    "stars": [
      [
        0,
        4.20365
      ],
      [
        0.04237,
        3.34158
      ],
      [
        0.23746,
        2.06049
      ]
    ],
    "hint": "Hai luồng gió cố định đẩy ngược chiều nhau. Thả ruồi đi qua cả hai vùng. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
        }
      ],
      "durationTicks": 58,
      "verifiedStars": 3,
      "expectedEvents": [
        "wind:rightward",
        "wind:leftward"
      ]
    },
    "prey": [
      0,
      4.7
    ],
    "target": [
      1.0542896615563018,
      0.9761141626721995
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.6
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.85
      },
      {
        "index": 2,
        "from": 0,
        "until": 3.066666666666667
      }
    ]
  },
  {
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
          1.7834295200508818,
          5.877370554406104
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.65,
          "speed": 1.8,
          "phase": -6.730796326794897
        }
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
    "hint": "Thả ruồi vào bóng, chạm để mở đường. Gió đưa ruồi đến nấm bật cuối cùng. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
      1.7834295200508818,
      5.877370554406104
    ],
    "optimalCuts": 2,
    "special": true,
    "difficulty": "Normal",
    "contentVersion": "hard-v3",
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.5166666666666666
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.95
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.4
      }
    ]
  }
];
