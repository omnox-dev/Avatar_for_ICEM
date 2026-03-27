import struct
import json
import re

def inspect_glb_json(filepath):
    with open(filepath, 'rb') as f:
        # Read the GLB header
        magic = f.read(4)
        if magic != b'glTF':
            return "Not a valid GLb file"
        version = struct.unpack('<I', f.read(4))[0]
        length = struct.unpack('<I', f.read(4))[0]
        
        # Read the JSON chunk
        chunk_length = struct.unpack('<I', f.read(4))[0]
        chunk_type = struct.unpack('<I', f.read(4))[0]
        if chunk_type != 0x4E4F534A: # JSON
            return "JSON chunk not found"
        
        json_data = f.read(chunk_length).decode('utf-8')
        gltf = json.loads(json_data)
        
        # Extract node names
        nodes = [n.get('name') for n in gltf.get('nodes', []) if n.get('name')]
        # Extract mesh names (often have morph targets)
        meshes = [m.get('name') for m in gltf.get('meshes', []) if m.get('name')]
        # Extract morph targets from ALL mesh primitives
        morph_names = []
        for mesh in gltf.get('meshes', []):
            for prim in mesh.get('primitives', []):
                targets = prim.get('targets', [])
                if targets:
                    names = mesh.get('extras', {}).get('targetNames') or prim.get('extras', {}).get('targetNames')
                    if names:
                        morph_names.extend(names)
        
        return {
            "root_nodes": [n.get('name') for n in gltf.get('nodes', []) if n.get('name')],
            "morph_targets": sorted(list(set(morph_names)))
        }

try:
    info = inspect_glb_json('c:/Users/Om/Documents/ICEM HKThon/frontend/public/avatar.glb')
    print("GLB Info:", json.dumps(info, indent=2))
except Exception as e:
    print(f"Error: {e}")
