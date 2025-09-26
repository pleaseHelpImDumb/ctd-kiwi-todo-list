import TodoList from "../features/TodoList/TodoList.jsx";
import TodoForm from "../features/TodoList/TodoForm.jsx";
import TodosViewForm from "../features/TodoList/TodosViewForm.jsx";

function TodosPage({
  todoState,
  addTodo,
  completeTodo,
  updateTodo,
  dispatch,
  todoActions,
}) {
  return (
    <div>
      <TodoForm onAddTodo={addTodo} isSaving={todoState.isSaving} />
      <TodoList
        todoList={todoState.todoList}
        isLoading={todoState.isLoading}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
      />
      {todoState.errorMessage && (
        <div id="error">
          <hr />
          <img
            src="/src/assets/error-icon.png"
            width="50px"
            height="50px"
            alt="Error"
          />
          <p>{todoState.errorMessage}</p>
          <button onClick={() => dispatch({ type: todoActions.completeError })}>
            Dismiss
          </button>
        </div>
      )}
      <hr />
      <TodosViewForm
        sortDirection={todoState.sortDirection}
        setSortDirection={(d) =>
          dispatch({
            type: todoActions.setSortDirection,
            string: d,
          })
        }
        sortField={todoState.sortField}
        setSortField={(f) =>
          dispatch({ type: todoActions.setSortField, string: f })
        }
        queryString={todoState.queryString}
        setQueryString={(v) =>
          dispatch({ type: todoActions.setQueryString, string: v })
        }
      />
    </div>
  );
}

export default TodosPage;
