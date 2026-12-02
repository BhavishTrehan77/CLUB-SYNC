// Shaped to match registration.model.js, bookmark.model.js, and membership.model.js

export const INITIAL_REGISTRATIONS = [
  {
    _id: "reg_01",
    userId: "usr_student_01",
    eventId: "evt_01",
    status: "registered",
    registeredAt: "2026-12-01T10:12:00.000Z",
    checkedInAt: null,
  },
  {
    _id: "reg_02",
    userId: "usr_student_01",
    eventId: "evt_03",
    status: "registered",
    registeredAt: "2026-12-01T14:40:00.000Z",
    checkedInAt: null,
  },
  {
    _id: "reg_03",
    userId: "usr_student_02",
    eventId: "evt_01",
    status: "registered",
    registeredAt: "2026-11-30T11:20:00.000Z",
    checkedInAt: null,
  },
  {
    _id: "reg_04",
    userId: "usr_student_03",
    eventId: "evt_01",
    status: "registered",
    registeredAt: "2026-12-01T08:05:00.000Z",
    checkedInAt: null,
  },
  {
    _id: "reg_05",
    userId: "usr_student_04",
    eventId: "evt_11",
    status: "registered",
    registeredAt: "2026-12-01T17:15:00.000Z",
    checkedInAt: null,
  },
  {
    _id: "reg_06",
    userId: "usr_student_05",
    eventId: "evt_01",
    status: "attended",
    registeredAt: "2026-11-28T09:00:00.000Z",
    checkedInAt: "2026-12-01T15:30:00.000Z",
  },
];

export const INITIAL_BOOKMARKS = [
  {
    _id: "bmk_01",
    userId: "usr_student_01",
    eventId: "evt_02",
    createdAt: "2026-12-01T12:00:00.000Z",
  },
  {
    _id: "bmk_02",
    userId: "usr_student_01",
    eventId: "evt_07",
    createdAt: "2026-12-01T18:30:00.000Z",
  },
  {
    _id: "bmk_03",
    userId: "usr_student_01",
    eventId: "evt_11",
    createdAt: "2026-12-02T07:45:00.000Z",
  },
];

export const INITIAL_MEMBERSHIPS = [
  {
    _id: "mem_01",
    userId: "usr_student_01",
    clubId: "club_03",
    role: "member",
    status: "active",
    joinedAt: "2026-08-24T10:00:00.000Z",
  },
  {
    _id: "mem_02",
    userId: "usr_student_01",
    clubId: "club_01",
    role: "member",
    status: "active",
    joinedAt: "2026-09-04T11:30:00.000Z",
  },
  {
    _id: "mem_03",
    userId: "usr_student_01",
    clubId: "club_07",
    role: "member",
    status: "active",
    joinedAt: "2026-09-18T16:15:00.000Z",
  },
];
