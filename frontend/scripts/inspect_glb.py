import struct

def find_bone_names(filepath):
    with open(filepath, 'rb') as f:
        data = f.read()
        # Look for the string "name" in the JSON part of GLB
        # This is a hacky way but works for finding potential root bone names
        import re
        names = re.findall(b'"name"\s*:\s*"([^"]+)"', data)
        return [n.decode('utf-8') for n in names]

try:
    bones = find_bone_names('c:/Users/Om/Documents/ICEM HKThon/frontend/public/elf_girl.glb')
    print("Potential Nodes/Bones in GLB:", bones[:20])
except Exception as e:
    print(f"Error reading GLB: {e}")
