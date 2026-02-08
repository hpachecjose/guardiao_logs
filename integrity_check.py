import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

BASELINE_FILE = ".integrity_baseline.json"

def calculate_file_hash(filepath):
    """Calculates the SHA-256 hash of a file."""
    sha256_hash = hashlib.sha256()
    try:
        with open(filepath, "rb") as f:
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()
    except FileNotFoundError:
        return None
    except PermissionError:
        print(f"Error: Permission denied for file {filepath}")
        return None

def load_baseline():
    """Loads the baseline from the JSON file."""
    if os.path.exists(BASELINE_FILE):
        with open(BASELINE_FILE, "r") as f:
            return json.load(f)
    return {}

def save_baseline(baseline):
    """Saves the baseline to the JSON file."""
    with open(BASELINE_FILE, "w") as f:
        json.dump(baseline, f, indent=4)

def get_files_from_path(path):
    """Returns a list of files from a directory or a single file path."""
    path_obj = Path(path)
    if path_obj.is_file():
        return [str(path_obj.resolve())]
    elif path_obj.is_dir():
        files = []
        for p in path_obj.rglob("*"):
             if p.is_file() and p.name != BASELINE_FILE and not p.name.startswith('.'):
                files.append(str(p.resolve()))
        return files
    else:
        print(f"Error: Path {path} not found.")
        return []

def init_baseline(path):
    """Initializes the baseline hashes for the given path."""
    baseline = load_baseline() # Load existing to merge or clear? 
    # Requirement: "Na primeira utilização, armazene os hashes..."
    # "Reinicialização manual" implies clearing or overwriting.
    # For init, we usually start fresh or update existing for the path.
    # Let's assume init adds/updates entries for the given path, effectively initializing them.
    
    files = get_files_from_path(path)
    if not files:
        return

    print(f"Initializing baseline for {path}...")
    for file_path in files:
        file_hash = calculate_file_hash(file_path)
        if file_hash:
            baseline[file_path] = file_hash
            print(f"Hashed: {file_path}")
    
    save_baseline(baseline)
    print("Hashes stored successfully.")

def check_integrity(path):
    """Checks the integrity of files in the path against the baseline."""
    baseline = load_baseline()
    if not baseline:
        print("Error: No baseline found. Run 'init' first.")
        return

    files = get_files_from_path(path)
    if not files:
        return

    print(f"Checking integrity for {path}...")
    discrepancies = False
    
    # Check for modified files
    for file_path in files:
        current_hash = calculate_file_hash(file_path)
        if file_path in baseline:
            stored_hash = baseline[file_path]
            if current_hash != stored_hash:
                print(f"Status: Modified (Hash mismatch) - {file_path}")
                discrepancies = True
            else:
                 # Verification request example indicates reporting "Status: Unmodified" for single file checks
                 # But usually we only report issues or a summary.
                 # Example: "./integrity-check check /var/log/syslog" -> "Status: Modified"
                 # Example: "./integrity-check check /var/log/auth.log" -> "Status: Unmodified"
                 pass 
        else:
             print(f"Status: New File (Not tracked) - {file_path}")
             # Not necessarily a discrepancy if we haven't initialized it, but good to know.

    # Also check for deleted files if path allows (not strictly required by prompt but good practice)
    # The prompt mainly focuses on "adulterações" (tampering) of existing files.
    
    if not discrepancies:
        print("Status: Unmodified") # General status if no issues found in the checked set
    elif discrepancies:
        pass # Individual errors printed above

def update_baseline(path):
    """Updates the hash for a specific file or directory."""
    baseline = load_baseline()
    if not baseline and not os.path.exists(BASELINE_FILE):
         print("Baseline does not exist. Creating new.")
         baseline = {}

    files = get_files_from_path(path)
    if not files:
        return

    print(f"Updating baseline for {path}...")
    for file_path in files:
        file_hash = calculate_file_hash(file_path)
        if file_hash:
            baseline[file_path] = file_hash
            print(f"Updated hash for: {file_path}")
    
    save_baseline(baseline)
    print("Hash updated successfully.")

def main():
    if len(sys.argv) < 3:
        print("Usage: python integrity_check.py <command> <path>")
        print("Commands: init, check, update")
        sys.exit(1)

    command = sys.argv[1]
    path = sys.argv[2]

    if command == "init":
        init_baseline(path)
    elif command == "check":
        check_integrity(path)
    elif command == "update":
        update_baseline(path)
    else:
        print(f"Unknown command: {command}")
        sys.exit(1)

if __name__ == "__main__":
    main()
