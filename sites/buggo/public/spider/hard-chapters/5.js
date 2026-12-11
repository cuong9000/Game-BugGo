// Authored Hard campaign v3; offline3star proof and timing probes recorded.
export default [
  {
    "id": 41,
    "name": "Two Flies One Spider",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
    "roundSeconds": 20,
    "gravity": [
      0,
      -10.8
    ],
    "bodies": [
      {
        "id": "left",
        "type": "Fly",
        "position": [
          -0.9,
          4.5
        ],
        "velocity": [
          1.14,
          0
        ]
      },
      {
        "id": "right",
        "type": "Fly",
        "position": [
          0.9,
          4.5
        ],
        "velocity": [
          -1.14,
          0
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -1.05,
          1.15
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -0.22920367320510326
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "left",
        "anchor": [
          -0.9,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "right",
        "anchor": [
          0.9,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "left",
        "anchor": [
          0.7999999999999999,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [],
    "stars": [
      [
        -0.32019,
        3.05076
      ],
      [
        0.4681,
        3.6957
      ],
      [
        0.21003,
        2.44488
      ]
    ],
    "hint": "Hai ruồi có quán tính hướng vào giữa. Thả cả hai tới cùng nhện. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 0
        }
      ],
      "durationTicks": 45,
      "expectedEvents": [],
      "verifiedStars": 3
    },
    "prey": [
      -0.9,
      4.5
    ],
    "target": [
      -1.05,
      1.15
    ],
    "optimalCuts": 3,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.5666666666666669
      },
      {
        "index": 1,
        "from": 0,
        "until": 1.4166666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 1.6833333333333336
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 42,
    "name": "Matching Spiders",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
    "roundSeconds": 20,
    "gravity": [
      0,
      -10.8
    ],
    "bodies": [
      {
        "id": "left",
        "type": "Fly",
        "position": [
          -1.3,
          4.5
        ],
        "color": 7973563
      },
      {
        "id": "right",
        "type": "Fly",
        "position": [
          1.3,
          4.8
        ],
        "color": 12358072
      }
    ],
    "targets": [
      {
        "id": "spider-left",
        "position": [
          -2.35,
          1.341212117334865
        ],
        "accepts": [
          "left"
        ],
        "color": 7973563,
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -0.18920367320510323
        }
      },
      {
        "id": "spider-right",
        "position": [
          0.25,
          1.3643789471249075
        ],
        "accepts": [
          "right"
        ],
        "color": 12358072,
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -0.8692036732051034
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "left",
        "anchor": [
          -1.3,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "right",
        "anchor": [
          1.3,
          6.6
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "left",
        "anchor": [
          0.3999999999999999,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [],
    "stars": [
      [
        -1.3,
        3.05076
      ],
      [
        1.3,
        3.85199
      ],
      [
        1.3,
        2.63377
      ]
    ],
    "hint": "Mỗi ruồi có một nhện tương ứng. Quan sát vị trí hai đích. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 15
        }
      ],
      "durationTicks": 61,
      "expectedEvents": [],
      "verifiedStars": 3
    },
    "prey": [
      -1.3,
      4.5
    ],
    "target": [
      -2.35,
      1.341212117334865
    ],
    "optimalCuts": 3,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.5666666666666669
      },
      {
        "index": 1,
        "from": 0,
        "until": 1.7000000000000002
      },
      {
        "index": 2,
        "from": 0,
        "until": 1.9500000000000002
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 43,
    "name": "Golden Guest First",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
    "roundSeconds": 20,
    "gravity": [
      0,
      -10.8
    ],
    "bodies": [
      {
        "id": "gold",
        "type": "GoldenFly",
        "position": [
          -1.3,
          4.5
        ]
      },
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          1.3,
          4.5
        ]
      }
    ],
    "targets": [
      {
        "id": "royal",
        "position": [
          -2.35,
          1
        ],
        "accepts": [
          "gold"
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -0.2692036732051033
        }
      },
      {
        "id": "regular",
        "position": [
          0.25,
          2
        ],
        "accepts": [
          "fly"
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -1.7492036732051033
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "gold",
        "anchor": [
          -1.3,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          1.3,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "gold",
        "anchor": [
          0.3999999999999999,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [],
    "stars": [
      [
        -1.3,
        2.95703
      ],
      [
        1.3,
        3.82769
      ],
      [
        1.3,
        3.05076
      ]
    ],
    "hint": "Ruồi vàng phải tới trước: thả ruồi thường muộn hơn. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 45
        }
      ],
      "durationTicks": 83,
      "expectedEvents": [],
      "verifiedStars": 3
    },
    "captureOrder": [
      "gold",
      "fly"
    ],
    "prey": [
      -1.3,
      4.5
    ],
    "target": [
      -2.35,
      1
    ],
    "optimalCuts": 3,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.5833333333333335
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.1166666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 2.3166666666666664
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 44,
    "name": "Ant Carriers",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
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
          -0.3424584788751055,
          2.7362645229977294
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
        "id": "hard-support",
        "body": "fly",
        "anchor": [
          1.7,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "ants",
        "type": "AntCarrier",
        "position": [
          0,
          2.5
        ],
        "w": 2,
        "h": 0.2,
        "motion": {
          "x": 1.2,
          "y": 0.2,
          "speed": 1.6
        }
      }
    ],
    "stars": [
      [
        0,
        4.05642
      ],
      [
        0,
        3.47574
      ],
      [
        0,
        2.95703
      ]
    ],
    "hint": "Kiến đang chở bệ. Đáp lên bệ để đi cùng chúng. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        }
      ],
      "durationTicks": 85,
      "expectedEvents": [
        "platform:ants"
      ],
      "verifiedStars": 3
    },
    "prey": [
      0,
      4.5
    ],
    "target": [
      -0.3424584788751055,
      2.7362645229977294
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.2666666666666668
      },
      {
        "index": 1,
        "from": 0,
        "until": 1.4666666666666668
      },
      {
        "index": 2,
        "from": 0,
        "until": 1.5833333333333335
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 45,
    "name": "Beetle Crossing",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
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
          -1.05,
          1.341212117334865
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -0.18920367320510323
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
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "fly",
        "anchor": [
          1.7,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "beetle",
        "type": "BeetleObstacle",
        "position": [
          0,
          2.6
        ],
        "radius": 0.45,
        "motion": {
          "x": 1.5,
          "speed": 2.2
        }
      }
    ],
    "stars": [
      [
        0,
        3.88929
      ],
      [
        0,
        3.14158
      ],
      [
        0,
        2.44488
      ]
    ],
    "hint": "Chờ bọ cánh cứng rời khỏi đường rơi. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        }
      ],
      "durationTicks": 44,
      "expectedEvents": [],
      "verifiedStars": 3
    },
    "prey": [
      0,
      4.5
    ],
    "target": [
      -1.05,
      1.341212117334865
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.35
      },
      {
        "index": 1,
        "from": 0,
        "until": 1.55
      },
      {
        "index": 2,
        "from": 0,
        "until": 1.6833333333333336
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 46,
    "name": "Dragonfly Breeze",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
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
          2.1256383172008855,
          1.3447942695440673
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -3.5307963267948965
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
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "fly",
        "anchor": [
          1.7,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "dragonfly",
        "type": "DragonflyWindZone",
        "position": [
          -0.5,
          3.1
        ],
        "w": 4,
        "h": 4,
        "force": [
          3,
          2
        ]
      }
    ],
    "stars": [
      [
        0.20468,
        3.89961
      ],
      [
        0.45545,
        3.16403
      ],
      [
        0.69913,
        2.44922
      ]
    ],
    "hint": "Đôi cánh chuồn chuồn tạo luồng gió chếch lên. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        }
      ],
      "durationTicks": 49,
      "expectedEvents": [
        "wind:dragonfly"
      ],
      "verifiedStars": 3
    },
    "prey": [
      0,
      4.5
    ],
    "target": [
      2.1256383172008855,
      1.3447942695440673
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.3833333333333333
      },
      {
        "index": 1,
        "from": 0,
        "until": 1.6
      },
      {
        "index": 2,
        "from": 0,
        "until": 1.75
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 47,
    "name": "Turn Gravity",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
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
          -1.05,
          5.838721110765407
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -1.7092036732051032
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
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "fly",
        "anchor": [
          1.7,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "gravity",
        "type": "GravitySwitch",
        "position": [
          0,
          3.6
        ],
        "w": 0.9,
        "h": 0.15,
        "gravity": [
          0,
          10.8
        ]
      }
    ],
    "stars": [
      [
        0,
        3.76466
      ],
      [
        0,
        3.46524
      ],
      [
        0,
        4.45269
      ]
    ],
    "hint": "Chạm công tắc tím để đổi chiều trọng lực. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        }
      ],
      "durationTicks": 82,
      "expectedEvents": [
        "gravity:gravity"
      ],
      "verifiedStars": 3
    },
    "prey": [
      0,
      4.5
    ],
    "target": [
      -1.05,
      5.838721110765407
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.4000000000000001
      },
      {
        "index": 1,
        "from": 0,
        "until": 1.4833333333333334
      },
      {
        "index": 2,
        "from": 0,
        "until": 1.1166666666666667
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 48,
    "name": "Moving Royal Spider",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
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
          -0.8660837123503518,
          1.341212117334865
        ],
        "motion": {
          "x": 0.9,
          "speed": 1.8,
          "phase": -0.6492036732051036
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
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "fly",
        "anchor": [
          1.7,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [],
    "stars": [
      [
        0,
        3.88929
      ],
      [
        0,
        3.14158
      ],
      [
        0,
        2.44488
      ]
    ],
    "hint": "Nhện đang di chuyển. Đón đúng thời điểm nó đi qua đường rơi. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 30
        }
      ],
      "durationTicks": 74,
      "expectedEvents": [],
      "verifiedStars": 3
    },
    "prey": [
      0,
      4.5
    ],
    "target": [
      -0.8660837123503518,
      1.341212117334865
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.85
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.05
      },
      {
        "index": 2,
        "from": 0,
        "until": 2.1833333333333336
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 49,
    "name": "Kingdom Labyrinth",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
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
          -0.4,
          4.5
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.2029446440395487,
          5.095157217399049
        ],
        "motion": {
          "x": 0.84,
          "speed": 2.4,
          "phase": -5.610796326794897
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          -0.4,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "fly",
        "anchor": [
          1.2999999999999998,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "leaf",
        "type": "LeafPlatform",
        "position": [
          0,
          3.1
        ],
        "w": 1.8,
        "h": 0.16,
        "rotation": 0.42
      },
      {
        "id": "spring",
        "type": "Spring",
        "position": [
          -1.7,
          1.5
        ],
        "w": 1.8,
        "h": 0.18,
        "boost": 7,
        "rotation": -0.12
      },
      {
        "id": "wind",
        "type": "WindFan",
        "position": [
          -1,
          3.3
        ],
        "w": 4,
        "h": 4,
        "force": [
          2,
          0
        ]
      },
      {
        "id": "wall",
        "type": "WoodenBlock",
        "position": [
          0.3,
          2.6
        ],
        "w": 0.24,
        "h": 1.2
      },
      {
        "id": "gear",
        "type": "RotatingGear",
        "position": [
          2.8,
          3
        ],
        "radius": 0.4,
        "spin": 2
      }
    ],
    "stars": [
      [
        -0.21765,
        3.24385
      ],
      [
        -1.39554,
        2.15053
      ],
      [
        -1.37848,
        2.99322
      ]
    ],
    "hint": "Trượt trên lá, tới lò xo và tận dụng gió để vượt mê cung. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        }
      ],
      "durationTicks": 101,
      "expectedEvents": [
        "platform:leaf",
        "bounce:spring",
        "wind:wind"
      ],
      "verifiedStars": 3
    },
    "prey": [
      -0.4,
      4.5
    ],
    "target": [
      -0.2029446440395487,
      5.095157217399049
    ],
    "optimalCuts": 2,
    "special": false,
    "difficulty": "Master",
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
        "until": 1.5333333333333334
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.3
      },
      {
        "index": 2,
        "from": 0,
        "until": 2.5666666666666664
      }
    ],
    "contentVersion": "hard-v3"
  },
  {
    "id": 50,
    "name": "Royal Web Finale",
    "world": 5,
    "chapter": 5,
    "worldName": "Vương quốc côn trùng",
    "worldTone": "#e2a84b",
    "environment": "kingdom",
    "roundSeconds": 20,
    "gravity": [
      0,
      -10.8
    ],
    "bodies": [
      {
        "id": "gold",
        "type": "GoldenFly",
        "position": [
          -1.6,
          4.5
        ]
      },
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          1.6,
          4.5
        ]
      }
    ],
    "targets": [
      {
        "id": "royal",
        "position": [
          -2.6500000000000004,
          5.956177461652835
        ],
        "accepts": [
          "gold"
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -3.109203673205103
        }
      },
      {
        "id": "regular",
        "position": [
          0.29334159564051765,
          5.219951193382902
        ],
        "accepts": [
          "fly"
        ],
        "motion": {
          "x": 1.05,
          "speed": 2.4,
          "phase": -7.069203673205104
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "gold",
        "anchor": [
          -1.6,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          1.6,
          6.3
        ],
        "length": 1.8,
        "type": "distance"
      },
      {
        "id": "hard-support",
        "body": "gold",
        "anchor": [
          0.09999999999999987,
          5.9
        ],
        "length": 2.3222715545545243,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "bubble",
        "type": "FloatingBubble",
        "position": [
          -1.6,
          3.1
        ],
        "radius": 0.55,
        "lift": 18
      },
      {
        "id": "switch",
        "type": "PressureSwitch",
        "position": [
          1.6,
          3.7
        ],
        "w": 0.8,
        "h": 0.15,
        "activates": [
          "door",
          "fan"
        ]
      },
      {
        "id": "door",
        "type": "MovingDoor",
        "position": [
          1.6,
          2.7
        ],
        "w": 1.4,
        "h": 0.2,
        "requires": "switch",
        "offset": [
          2.2,
          0
        ],
        "openSpeed": 3
      },
      {
        "id": "fan",
        "type": "WindFan",
        "position": [
          1.6,
          3
        ],
        "w": 3,
        "h": 3,
        "force": [
          -1.3,
          0
        ],
        "requires": "switch"
      },
      {
        "id": "spring",
        "type": "Spring",
        "position": [
          1.2,
          1.7
        ],
        "w": 2.3,
        "h": 0.18,
        "boost": 7
      }
    ],
    "stars": [
      [
        -1.6,
        2.94569
      ],
      [
        1.56846,
        2.8604
      ],
      [
        1.4675,
        3.12349
      ]
    ],
    "hint": "Đưa ruồi vàng lên bằng bong bóng trước. Sau đó cho ruồi thường qua cửa và lò xo. Cắt tơ phụ rồi canh nhịp thả mồi. Sao chỉ sáng trong thời gian ngắn.",
    "solution": {
      "actions": [
        {
          "tick": 0,
          "kind": "cut",
          "id": "hard-support"
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 0
        },
        {
          "kind": "pop",
          "id": "bubble",
          "tick": 110
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 160
        }
      ],
      "durationTicks": 216,
      "expectedEvents": [
        "bubble:bubble",
        "pop:bubble",
        "switch:switch",
        "wind:fan",
        "bounce:spring"
      ],
      "verifiedStars": 3
    },
    "captureOrder": [
      "gold",
      "fly"
    ],
    "prey": [
      -1.6,
      4.5
    ],
    "target": [
      -2.6500000000000004,
      5.956177461652835
    ],
    "optimalCuts": 3,
    "special": true,
    "difficulty": "Final Challenge",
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
        "until": 1.6166666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.266666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.233333333333333
      }
    ],
    "contentVersion": "hard-v3"
  }
];
