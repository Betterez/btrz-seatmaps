const assert = require("node:assert/strict");
const { describe, it } = require("node:test");
const { SeatmapSection } = require("../src/seatmap-section.js");

describe("Seatmap section seat fee labels", function () {
  const labels = SeatmapSection.LABELS;

  it("should label a surcharge with + (seat fees without a sign)", function () {
    assert.equal(SeatmapSection.getFeeValueLabel({ type: "$", value: "5.00" }), "+$5.00");
    assert.equal(SeatmapSection.getFeeValueLabel({ type: "%", value: "10", displaySign: "+" }), "+10%");
  });

  it("should label a discount with -", function () {
    assert.equal(SeatmapSection.getFeeValueLabel({ type: "$", value: "5.00", displaySign: "-" }), "-$5.00");
    assert.equal(SeatmapSection.getFeeValueLabel({ type: "%", value: "10", isDiscount: true }), "-10%");
  });

  it("should label an override price without a sign", function () {
    assert.equal(SeatmapSection.getFeeValueLabel({ type: "override", value: "40.00", displaySign: "" }), "$40.00");
  });

  it("should show the discount in the seat title", function () {
    const fees = [{ _id: "fee1", name: "WC", type: "$", value: "5.00", displaySign: "-" }];
    const title = SeatmapSection.getSeatTitle({ label: "24", fee: "fee1" }, "", labels, [], fees);
    assert.match(title, /Fee: WC \(-\$5\.00\)/);
  });
});
