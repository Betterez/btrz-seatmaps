const assert = require("node:assert/strict");
const { beforeEach, describe, it } = require("node:test");
const { JSDOM } = require("jsdom");
const { SeatmapSection } = require("../src/seatmap-section.js");

describe("Seatmap section", function () {
  const sectionCoachBus = new SeatmapSection(
    "grid",
    {
      rowsEnumNoGaps: true,
      seatsPerRowLeft: 2,
      seatsPerRowRight: 2,
      facilities: [
        {
          type: "door",
          row: 1,
          col: 5,
          height: 1,
          width: 1,
          alignment: {
            key: 2, value: "Right"
          }
        },
        {
          type: "driver",
          row: 1,
          col: 1,
          height: 1,
          width: 5,
          label: "",
          alignment: {
            key: 1, value: "Left"
          }
        }
      ],
      availableRows: 15,
      availableCols: 5,
      customSeats: [],
      enumType: 2,
      enumDir: 2,
      startingSeatLabel: 1,
      rowLabelType: 1,
      seatLabelType: 1,
      startingRowLabel: "1",
      showRowLabels: true,
      lastRowNoGap: true,
      name: "Main",
      capacity: 57,
      seats: [],
      rowLabelRange: ""
    }
  );
  const sectionShuttleBus = new SeatmapSection(
    "grid",
    {
      rowsEnumNoGaps: true,
      seatsPerRowLeft: 2,
      seatsPerRowRight: 1,
      facilities: [
        {
          type: "door",
          row: 1,
          col: 4,
          height: 1,
          width: 1,
          alignment: {
            key: 2, value: "Right"
          }
        },
        {
          type: "driver",
          row: 1,
          col: 1,
          height: 1,
          width: 5,
          label: "",
          alignment: {
            key: 1, value: "Left"
          }
        }
      ],
      availableRows: 8,
      availableCols: 4,
      customSeats: [],
      enumType: 1,
      enumDir: 1,
      startingSeatLabel: 1,
      rowLabelType: 2,
      seatLabelType: 1,
      startingRowLabel: "A",
      showRowLabels: true,
      lastRowNoGap: true,
      sectionName: "Main",
      capacity: 22,
      seats: []
    }
  );

  beforeEach(() => {
  const dom = new JSDOM(
    `<html>
       <body>
       <div id="grid"></div>
       </body>
     </html>`,
     { url: 'http://localhost' },
  );

  global.window = dom.window;
  global.document = dom.window.document;
  })

  describe("Building seats from initial Coach bus template.", () => {
    it("Should process settings properly.", () => {
      assert.equal(sectionCoachBus.availableCols, 5);
      assert.equal(sectionCoachBus.seats.length, 57);
      assert.equal(sectionCoachBus.getCapacity(), 57);
      assert.equal(sectionCoachBus.facilities.filter((e) => e.type === "driver").length, 1);
      assert.equal(sectionCoachBus.facilities.filter((e) => e.type === "door").length, 1);
      assert.equal(sectionCoachBus.facilities.length, 2);
      assert.equal(sectionCoachBus.corridor.length, 13);
      assert.equal(sectionCoachBus.seats.filter((s) => s.rowLabel === 14).length, sectionCoachBus.availableCols);
      assert.equal(sectionCoachBus.corridor.map((c) => c.label).join(","), "1,2,3,4,5,6,7,8,9,10,11,12,13");
    });

    it("Should build seat titles properly.", () => {
      sectionCoachBus.draw();
      assert.equal(
        document.querySelectorAll("#grid [data-type='seat'][data-index='1'][data-status='available']")[0].title,
        "Section: Main \nRow: 1 \nSeat: 1 \nStatus: Available \n"
      );
      new SeatmapSection("grid", {}, {labels: {section: "Section", row: "Rangée", seat: "Siège", status: "Statut"}}).draw();
      assert.equal(
        document.querySelectorAll("#grid [data-type='seat'][data-index='1'][data-status='available']")[0].title,
        "Rangée: 1 \nSiège: 1 \nStatut: Available \n"
      );
    });

    it("Should draw the seatmap properly.", () => {
      sectionCoachBus.draw();
      assert.equal(document.querySelectorAll("#grid [data-type='driver']").length, 1);
      assert.equal(document.querySelectorAll("#grid [data-type='door']").length, 1);
      assert.equal(document.querySelectorAll("#grid [data-type='seat'][data-status='available']").length, 57);
      assert.equal(document.querySelectorAll("#grid [data-type='seat'][data-status='unavailable']").length, 0);
      assert.equal(document.querySelector("#grid [data-type='seat'][data-index='1']").style["grid-area"], "2/5/3/6");
      assert.equal(document.querySelector("#grid [data-type='seat'][data-index='4']").style["grid-area"], "2/1/3/2");
    });
  });

  describe("Keyboard navigation on reserved seats.", () => {
    const buildSection = ({isBackOffice, isEditing}) => {
      return new SeatmapSection(
        "grid",
        {
          _id: "section-reserved-test",
          rowsEnumNoGaps: true,
          seatsPerRowLeft: 2,
          seatsPerRowRight: 2,
          facilities: [
            {
              type: "driver", row: 1, col: 1, height: 1, width: 5, label: "",
              alignment: { key: 1, value: "Left" }
            }
          ],
          availableRows: 5,
          availableCols: 5,
          customSeats: [
            { row: 2, col: 1, status: "reserved", label: "1" },
            { row: 2, col: 2, status: "available", label: "2" }
          ],
          enumType: 2,
          enumDir: 2,
          startingSeatLabel: 1,
          rowLabelType: 1,
          seatLabelType: 1,
          startingRowLabel: "1",
          showRowLabels: true,
          lastRowNoGap: true,
          name: "Main",
          capacity: 16,
          seats: [],
          rowLabelRange: ""
        },
        {isEditing},
        isBackOffice
      );
    };

    it("Should make reserved seats keyboard-navigable in backoffice.", () => {
      const section = buildSection({isBackOffice: true, isEditing: false});
      const reservedSeat = section.seats.find((s) => s.row === 2 && s.col === 1);
      const availableSeat = section.seats.find((s) => s.row === 2 && s.col === 2);

      assert.equal(reservedSeat.status, "reserved");
      assert.equal(reservedSeat.allowKeyNav, true);
      assert.equal(availableSeat.allowKeyNav, true);

      section.draw();
      assert.equal(
        document.querySelectorAll("#grid [data-type='seat'][data-status='reserved'][data-keynav='true']").length,
        1
      );
    });

    it("Should make reserved seats keyboard-navigable in the seatmap editor.", () => {
      const section = buildSection({isBackOffice: false, isEditing: true});
      const reservedSeat = section.seats.find((s) => s.row === 2 && s.col === 1);

      assert.equal(reservedSeat.status, "reserved");
      assert.equal(reservedSeat.allowKeyNav, true);

      section.draw();
      assert.equal(
        document.querySelectorAll("#grid [data-type='seat'][data-status='reserved'][data-keynav='true']").length,
        1
      );
    });

    it("Should NOT make reserved seats keyboard-navigable in websales (downgraded to blocked).", () => {
      const section = buildSection({isBackOffice: false, isEditing: false});
      const reservedSeat = section.seats.find((s) => s.row === 2 && s.col === 1);

      assert.equal(reservedSeat.status, "blocked");
      assert.equal(reservedSeat.allowKeyNav, false);

      section.draw();
      assert.equal(
        document.querySelectorAll("#grid [data-type='seat'][data-status='reserved'][data-keynav='true']").length,
        0
      );
    });

    it("Should focus reserved seats with focusOnNextSelected in backoffice.", () => {
      const section = buildSection({isBackOffice: true, isEditing: false});
      section.draw();

      document.querySelectorAll("#grid [data-type='seat'][data-status='available'][data-keynav='true']")
        .forEach((el) => {
          el.dataset.selected = "true";
        });

      section.focusOnNextSelected();

      const focused = document.querySelector("#grid [data-focus='true']");
      assert.ok(focused);
      assert.equal(focused.dataset.status, "reserved");
    });

    it("Should not focus reserved seats with focusOnNextSelected outside backoffice.", () => {
      const section = buildSection({isBackOffice: false, isEditing: true});
      section.draw();

      assert.equal(
        document.querySelectorAll("#grid [data-type='seat'][data-status='reserved'][data-keynav='true']").length,
        1
      );

      document.querySelectorAll("#grid [data-type='seat'][data-status='available'][data-keynav='true']")
        .forEach((el) => {
          el.dataset.selected = "true";
        });

      section.focusOnNextSelected();

      const focused = document.querySelector("#grid [data-focus='true']");
      assert.equal(focused, null);
    });

    it("Should not focus blocked or unavailable seats with focusOnNextSelected.", () => {
      const section = new SeatmapSection(
        "grid",
        {
          _id: "section-focus-blocked-test",
          rowsEnumNoGaps: true,
          seatsPerRowLeft: 2,
          seatsPerRowRight: 2,
          facilities: [
            {
              type: "driver", row: 1, col: 1, height: 1, width: 5, label: "",
              alignment: { key: 1, value: "Left" }
            }
          ],
          availableRows: 5,
          availableCols: 5,
          customSeats: [
            { row: 2, col: 1, status: "blocked", label: "1" },
            { row: 2, col: 2, status: "unavailable", label: "2" },
            { row: 2, col: 4, status: "available", label: "3" }
          ],
          enumType: 2,
          enumDir: 2,
          startingSeatLabel: 1,
          rowLabelType: 1,
          seatLabelType: 1,
          startingRowLabel: "1",
          showRowLabels: true,
          lastRowNoGap: true,
          name: "Main",
          capacity: 16,
          seats: [],
          rowLabelRange: ""
        },
        {isEditing: false},
        true
      );
      section.draw();

      document.querySelectorAll("#grid [data-type='seat'][data-status='blocked'], #grid [data-type='seat'][data-status='unavailable']")
        .forEach((el) => {
          el.dataset.keynav = "true";
        });

      document.querySelectorAll("#grid [data-type='seat'][data-status='available'][data-keynav='true']")
        .forEach((el) => {
          el.dataset.selected = "true";
        });

      section.focusOnNextSelected();

      const focused = document.querySelector("#grid [data-focus='true']");
      assert.equal(focused, null);
    });
  });

  describe("Building seats from initial Shuttle bus template.", () => {
    it("Should process settings properly.", () => {
      assert.equal(sectionShuttleBus.availableCols, 4);
      assert.equal(sectionShuttleBus.seats.length, 22);
      assert.equal(sectionShuttleBus.getCapacity(), 22);
      assert.equal(sectionShuttleBus.facilities.filter((e) => e.type === "driver").length, 1);
      assert.equal(sectionShuttleBus.facilities.filter((e) => e.type === "door").length, 1);
      assert.equal(sectionShuttleBus.facilities.length, 2);
      assert.equal(sectionShuttleBus.corridor.length, 6);
      assert.equal(sectionShuttleBus.seats.filter((s) => s.rowLabel === "G").length, sectionShuttleBus.availableCols);
      assert.equal(sectionShuttleBus.corridor.map((c) => c.label).join(","), "A,B,C,D,E,F");
    });

    it("Should draw the seatmap properly.", () => {
      sectionShuttleBus.draw();
      assert.equal(document.querySelectorAll("#grid [data-type='driver']").length, 1);
      assert.equal(document.querySelectorAll("#grid [data-type='door']").length, 1);
      assert.equal(document.querySelectorAll("#grid [data-type='seat'][data-status='available']").length, 22);
      assert.equal(document.querySelectorAll("#grid [data-type='seat'][data-status='unavailable']").length, 0);
      assert.equal(document.querySelector("#grid [data-type='seat'][data-index='1']").style["grid-area"], "2/1/3/2");
      assert.equal(document.querySelector("#grid [data-type='seat'][data-index='3']").style["grid-area"], "2/4/3/5");
    });
  });

  describe("Seat orientation", () => {
    const buildOrientationSection = (customSeats) => {
      return new SeatmapSection(
        "grid",
        {
          allowSeatOrientation: true,
          rowsEnumNoGaps: true,
          seatsPerRowLeft: 2,
          seatsPerRowRight: 2,
          facilities: [
            {
              type: "driver", row: 1, col: 1, height: 1, width: 5, label: "",
              alignment: { key: 1, value: "Left" }
            }
          ],
          availableRows: 5,
          availableCols: 5,
          customSeats,
          enumType: 2,
          enumDir: 2,
          startingSeatLabel: 1,
          rowLabelType: 1,
          seatLabelType: 1,
          startingRowLabel: "1",
          showRowLabels: true,
          lastRowNoGap: true,
          name: "Main",
          capacity: 16,
          seats: [],
          rowLabelRange: ""
        },
        { isEditing: true }
      );
    };

    it("Should default missing orientation to front when allowSeatOrientation is enabled", () => {
      const section = buildOrientationSection([
        { row: 2, col: 1, status: "available", label: "1" }
      ]);
      const seat = section.seats.find((s) => s.row === 2 && s.col === 1);

      assert.equal(seat.orientation, "front");

      section.draw();
      assert.equal(
        document.querySelector(`#grid [data-type='seat'][data-index='${seat.index}']`).getAttribute("data-orientation"),
        "front"
      );
    });

    it("Should not assign orientation when customSeat orientation is none", () => {
      const section = buildOrientationSection([
        { row: 2, col: 1, status: "available", label: "1", orientation: "none" },
        { row: 2, col: 2, status: "available", label: "2", orientation: "rear" }
      ]);
      const plainSeat = section.seats.find((s) => s.row === 2 && s.col === 1);
      const rearSeat = section.seats.find((s) => s.row === 2 && s.col === 2);

      assert.equal(plainSeat.orientation, undefined);
      assert.equal(rearSeat.orientation, "rear");

      section.draw();
      assert.equal(
        document.querySelector(`#grid [data-type='seat'][data-index='${plainSeat.index}']`).getAttribute("data-orientation"),
        null
      );
      assert.equal(
        document.querySelector(`#grid [data-type='seat'][data-index='${rearSeat.index}']`).getAttribute("data-orientation"),
        "rear"
      );
    });
  });

  describe("Row labels when the only seat row is the last row after the driver row.", () => {
    function buildShortSection(overrides = {}) {
      return new SeatmapSection("grid", {
        rowsEnumNoGaps: false,
        seatsPerRowLeft: 1,
        seatsPerRowRight: 1,
        customSeats: [],
        facilities: [
          { type: "door", row: 1, col: 3, height: 1, width: 1, alignment: { key: 2, value: "Right" } },
          { type: "driver", row: 1, col: 1, height: 1, width: 3, label: "", alignment: { key: 1, value: "Left" } }
        ],
        availableRows: "2",
        availableCols: 3,
        enumType: 1,
        enumDir: 2,
        startingSeatLabel: 1,
        rowLabelType: 1,
        seatLabelType: 1,
        startingRowLabel: "1",
        showRowLabels: true,
        lastRowNoGap: true,
        name: "Main",
        capacity: 3,
        rowLabelRange: "",
        ...overrides
      });
    }

    it("Should label the seats with the starting row label.", () => {
      const section = buildShortSection();
      assert.equal(section.corridor.length, 0);
      assert.equal(section.seats.length, 3);
      section.seats.forEach((s) => {
        assert.equal(s.row, 2);
        assert.equal(s.rowLabel, "1");
        assert.notEqual(s.label, undefined);
      });
    });

    it("Should use the configured starting row label and type.", () => {
      const section = buildShortSection({ rowLabelType: 2, startingRowLabel: "C" });
      section.seats.forEach((s) => assert.equal(s.rowLabel, "C"));
    });

    it("Should use the default first label when row labels are hidden.", () => {
      assert.ok(buildShortSection({ showRowLabels: false }).seats.every((s) => s.rowLabel === 1));
      assert.ok(buildShortSection({ showRowLabels: false, rowLabelType: 2 }).seats.every((s) => s.rowLabel === "A"));
    });

    it("Should expose the row label on the drawn seat.", () => {
      buildShortSection().draw();
      const seats = document.querySelectorAll("#grid [data-type='seat']");
      assert.equal(seats.length, 3);
      seats.forEach((e) => assert.equal(e.dataset.rowLabel, "1"));
    });
  });

});
