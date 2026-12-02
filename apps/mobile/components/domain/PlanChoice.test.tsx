import { describe, expect, jest, test } from "@jest/globals";
import { fireEvent, render } from "@testing-library/react-native";
import { PlanChoice } from "./PlanChoice";

describe("PlanChoice", () => {
  test("anual vem selecionado e mostra preço mensal equivalente e o desconto", () => {
    const { getByText, getByLabelText } = render(
      <PlanChoice pending={false} onSubscribe={() => {}} />,
    );
    expect(getByText("R$ 20/mês")).toBeTruthy();
    expect(getByText("Economize 33%")).toBeTruthy();
    expect(getByLabelText(/Plano anual/).props.accessibilityState).toMatchObject({ checked: true });
  });

  test("tocar em mensal e no CTA chama onSubscribe('month')", () => {
    const onSubscribe = jest.fn();
    const { getByLabelText, getByText } = render(
      <PlanChoice pending={false} onSubscribe={onSubscribe} />,
    );
    fireEvent.press(getByLabelText(/Plano mensal/));
    fireEvent.press(getByText("Começar 7 dias grátis"));
    expect(onSubscribe).toHaveBeenCalledWith("month");
  });

  test("CTA sem trocar de plano assina o anual", () => {
    const onSubscribe = jest.fn();
    const { getByText } = render(<PlanChoice pending={false} onSubscribe={onSubscribe} />);
    fireEvent.press(getByText("Começar 7 dias grátis"));
    expect(onSubscribe).toHaveBeenCalledWith("year");
  });

  test("sem secondaryLabel não renderiza botão secundário", () => {
    const { queryByText, rerender, getByText } = render(
      <PlanChoice pending={false} onSubscribe={() => {}} />,
    );
    expect(queryByText("Sair da conta")).toBeNull();
    rerender(
      <PlanChoice
        pending={false}
        onSubscribe={() => {}}
        secondaryLabel="Sair da conta"
        onSecondary={() => {}}
      />,
    );
    expect(getByText("Sair da conta")).toBeTruthy();
  });
});
