import React, { useState, useRef, useEffect } from "react";
import styles from "./CustomSelect.module.css";
import { ChevronDown, Check, PlusCircle } from "lucide-react";
import { createPortal } from "react-dom";

export default function CustomSelect({
  border = "1px solid #d2d0d4",
  background = "#f8f8f8",
  labels,
  options = [],
  selected,
  setSelected,
  placeholder = "Select an option",
  width = "220px",
  padding = "10px 12px",
  showAddOption = false,
  customModalComponent: CustomModal,
  onAdd,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [hovered, setHovered] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    setSelected(option?.value);
    setIsOpen(false);
  };

  return (
    <div className={styles.dropdown} style={{ width }} ref={dropdownRef}>
      <button
        className={styles.dropdownButton}
        style={{ padding, background, border }}
        onClick={() => setIsOpen(!isOpen)}
      >
        {selected
          ? options.find((opt) => opt?.value === selected)?.label
          : placeholder}
        <ChevronDown className={styles.icon} size={18} />
      </button>

      {isOpen && (
        <ul className={styles.dropdownList}>
          {options.map((option, i) => {
            const isSelected = selected === option?.value;
            const isHovered = hovered === option?.value;
            const isActive =
              isSelected && (hovered === null || hovered === selected);

            return (
              <li
                key={i}
                className={`${styles.dropdownItem} ${isActive ? styles.active : ""
                  } ${isHovered ? styles.hovered : ""}`}
                onClick={() => handleSelect(option)}
                onMouseEnter={() => setHovered(option?.value)}
                onMouseLeave={() => setHovered(null)}
              >
                <span>{option?.label}</span>
                {(isSelected) && (
                  <Check size={16} className={styles.check} />
                )}
              </li>
            );
          })}

          {showAddOption && (
            <>
              <li className={styles.separator}></li>
              <li className={styles.addNew} onClick={() => setShowModal(true)}>
                <PlusCircle size={16} className={styles.addIcon} />
                Add New {labels}
              </li>
            </>
          )}
        </ul>
      )}

      {showModal &&
        CustomModal &&
        createPortal(
          <div className={styles.overlay}>
            <CustomModal onClose={() => setShowModal(false)} onAdd={(newItem) => {
              // set selected to new item
              setSelected(newItem?.value);
              setShowModal(false);

              // Instead of mutating options array, notify parent to add it
              if (typeof onAdd === "function") {
                onAdd(newItem); // parent will update its state (here we re-fetch)
              }
            }}
            />
          </div>,
          document.body
        )}
    </div>
  );
}
