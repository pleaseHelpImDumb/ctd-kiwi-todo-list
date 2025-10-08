import "./TodoList.css";
import TodoListItem from "./TodoListItem.jsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";

function TodoList({ todoList, onCompleteTodo, onUpdateTodo, isLoading }) {
  const filteredTodoList = todoList.filter((todo) => {
    return !todo.isCompleted;
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const itemsPerPage = 2;
  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const indexOfFirstTodo = (currentPage - 1) * itemsPerPage;
  const totalPages = Math.ceil(filteredTodoList.length / itemsPerPage);

  const currentTodos = filteredTodoList.slice(
    indexOfFirstTodo,
    indexOfFirstTodo + itemsPerPage
  );

  function handlePreviousPage() {
    const newPage = currentPage - 1;
    if (newPage >= 1) {
      setSearchParams({ page: newPage.toString() });
    }
  }

  function handleNextPage() {
    const newPage = currentPage + 1;
    if (newPage <= totalPages) {
      setSearchParams({ page: newPage.toString() });
    }
  }
  const navigate = useNavigate();

  useEffect(() => {
    if (totalPages > 0) {
      if (isNaN(currentPage) || currentPage < 1 || currentPage > totalPages) {
        navigate("/");
      }
    }
  }, [currentPage, totalPages, navigate]);

  return (
    <>
      {isLoading ? (
        <p>Todo list loading...</p>
      ) : filteredTodoList.length === 0 ? (
        <p>Add todo above to get started</p>
      ) : (
        <div>
          <ul>
            {currentTodos.map((todo) => (
              <TodoListItem
                key={todo.id}
                todo={todo}
                onUpdateTodo={onUpdateTodo}
                onCompleteTodo={onCompleteTodo}
              />
            ))}
          </ul>
          <div className="paginationControls">
            <button
              disabled={currentPage === 1}
              type="button"
              onClick={() => handlePreviousPage()}
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              type="button"
              onClick={() => handleNextPage()}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default TodoList;
