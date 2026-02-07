import math
import heapq

class Graph:
    def __init__(self):
        # Dictionary to store the graph: {node_id: {'coords': (x, y), 'neighbors': {neighbor_id: cost}}}
        self.nodes = {}

    def add_node(self, node_id, x, y):
        self.nodes[node_id] = {'coords': (x, y), 'neighbors': {}}

    def add_edge(self, u, v, weight=None):
        # If weight is not provided, calculate Euclidean distance
        if weight is None:
            x1, y1 = self.nodes[u]['coords']
            x2, y2 = self.nodes[v]['coords']
            weight = math.sqrt((x1 - x2)**2 + (y1 - y2)**2)
        
        self.nodes[u]['neighbors'][v] = weight
        self.nodes[v]['neighbors'][u] = weight  # Undirected graph for now

    def get_coords(self, node_id):
        return self.nodes[node_id]['coords']

def heuristic(a, b, graph):
    # Euclidean distance heuristic
    x1, y1 = graph.get_coords(a)
    x2, y2 = graph.get_coords(b)
    return math.sqrt((x1 - x2)**2 + (y1 - y2)**2)

def a_star_search(graph, start, goal):
    priority_queue = []
    heapq.heappush(priority_queue, (0, start))
    came_from = {start: None}
    cost_so_far = {start: 0}

    while priority_queue:
        current_cost, current_node = heapq.heappop(priority_queue)

        if current_node == goal:
            break

        for neighbor, weight in graph.nodes[current_node]['neighbors'].items():
            new_cost = cost_so_far[current_node] + weight
            if neighbor not in cost_so_far or new_cost < cost_so_far[neighbor]:
                cost_so_far[neighbor] = new_cost
                priority = new_cost + heuristic(neighbor, goal, graph)
                heapq.heappush(priority_queue, (priority, neighbor))
                came_from[neighbor] = current_node
    
    # Reconstruct path
    path = []
    if goal not in came_from:
        return None # No path found
    
    current = goal
    while current is not None:
        path.append(current)
        current = came_from[current]
    path.reverse()
    return path
