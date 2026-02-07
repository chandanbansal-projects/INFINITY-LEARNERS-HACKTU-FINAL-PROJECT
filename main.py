from flask import Flask, request, jsonify
from routing_engine import Graph, a_star_search

app = Flask(__name__)

# Initialize a dummy graph
graph = Graph()
# Adding some dummy nodes (simulating a small grid)
# Nodes 0-9 in a generic layout
graph.add_node('A', 0, 0)
graph.add_node('B', 1, 0)
graph.add_node('C', 2, 0)
graph.add_node('D', 0, 1)
graph.add_node('E', 1, 1)
graph.add_node('F', 2, 1)
graph.add_node('G', 0, 2)
graph.add_node('H', 1, 2)
graph.add_node('I', 2, 2)

# Adding edges
graph.add_edge('A', 'B')
graph.add_edge('B', 'C')
graph.add_edge('A', 'D')
graph.add_edge('B', 'E')
graph.add_edge('C', 'F')
graph.add_edge('D', 'E')
graph.add_edge('E', 'F')
graph.add_edge('D', 'G')
graph.add_edge('E', 'H')
graph.add_edge('F', 'I')
graph.add_edge('G', 'H')
graph.add_edge('H', 'I')


@app.route('/route', methods=['GET'])
def get_route():
    start_node = request.args.get('start')
    end_node = request.args.get('end')

    if not start_node or not end_node:
        return jsonify({'error': 'Please provide both start and end parameters'}), 400

    if start_node not in graph.nodes or end_node not in graph.nodes:
         return jsonify({'error': 'Start or end node not found in graph'}), 404

    path = a_star_search(graph, start_node, end_node)

    if path:
        return jsonify({'path': path})
    else:
        return jsonify({'error': 'No path found'}), 404

if __name__ == '__main__':
    app.run(debug=True)
