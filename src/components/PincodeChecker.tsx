"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { PinResult } from "./HeaderClient";
import { PincodeField } from "./PincodeField";

export function PincodeChecker() {
  const { pincode, setPincode } = useCart();
  const [checked, setChecked] = useState("");
  return (
    <div className="pincheck">
      <PincodeField id="pin-home" initial={pincode} onCheck={(p) => { setChecked(p); setPincode(p); }} />
      {checked && <PinResult pincode={checked} />}
    </div>
  );
}
