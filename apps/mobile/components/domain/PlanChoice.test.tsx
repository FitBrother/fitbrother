import { describe, expect, jest, test } from "@jest/globals";
import { fireEvent, render } from "@testing-library/react-native";
import { PlanChoice } from "./PlanChoice";

describe("PlanChoice", () => {
  test("anual vem selecionado e mostra preço mensal equivalente e o desconto", () => {
    const { getByText, getByLabelText } = render(
      <PlanChoice pending={false} onSubscribe={() => {}} />,
    );
    expect(getByText("R$ 16,67/mês")).toBeTruthy();
    expect(getByText("Economize 44%")).toBeTruthy();
    expect(getByLabelText(/Plano anual/).props.accessibilityState).toMatchObject({ checked: true });
  });

  test("'Assinar agora' é o CTA principal e assina o anual sem trial por padrão", () => {
    const onSubscribe = jest.fn();
    const { getByText } = render(<PlanChoice pending={false} onSubscribe={onSubscribe} />);
    fireEvent.press(getByText("Assinar agora"));
    expect(onSubscribe).toHaveBeenCalledWith("year", false);
  });

  test("mensal selecionado: assinar agora e testar usam o plano mensal", () => {
    const onSubscribe = jest.fn();
    const { getByLabelText, getByText } = render(
      <PlanChoice pending={false} onSubscribe={onSubscribe} />,
    );
    fireEvent.press(getByLabelText(/Plano mensal/));
    fireEvent.press(getByText("Assinar agora"));
    expect(onSubscribe).toHaveBeenLastCalledWith("month", false);
    fireEvent.press(getByText("Testar 7 dias grátis"));
    expect(onSubscribe).toHaveBeenLastCalledWith("month", true);
  });

  test("o botão de teste assina o plano escolhido com trial", () => {
    const onSubscribe = jest.fn();
    const { getByText } = render(<PlanChoice pending={false} onSubscribe={onSubscribe} />);
    fireEvent.press(getByText("Testar 7 dias grátis"));
    expect(onSubscribe).toHaveBeenCalledWith("year", true);
  });

  test("cada botão diz quando cobra, com o valor do plano escolhido", () => {
    const { getByText, getByLabelText } = render(
      <PlanChoice pending={false} onSubscribe={() => {}} />,
    );
    expect(getByText("Cobrado hoje: R$ 200")).toBeTruthy();
    expect(getByText(/^Primeira cobrança em \d{1,2} [a-z]{3}: R\$ 200$/)).toBeTruthy();
    fireEvent.press(getByLabelText(/Plano mensal/));
    expect(getByText("Cobrado hoje: R$ 30")).toBeTruthy();
    expect(getByText(/^Primeira cobrança em \d{1,2} [a-z]{3}: R\$ 30$/)).toBeTruthy();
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

  test("sem direito a trial só existe 'Assinar agora' e não promete dias grátis", () => {
    const onSubscribe = jest.fn();
    const { getByText, queryByText } = render(
      <PlanChoice pending={false} onSubscribe={onSubscribe} trialEligible={false} />,
    );
    expect(queryByText(/grátis/)).toBeNull();
    expect(queryByText(/Primeira cobrança/)).toBeNull();
    fireEvent.press(getByText("Assinar agora"));
    expect(onSubscribe).toHaveBeenCalledWith("year", false);
  });

  test("com trial avisa que é 1 por cartão e não promete 'nada é cobrado hoje'", () => {
    const { getByText, queryByText } = render(
      <PlanChoice pending={false} onSubscribe={() => {}} />,
    );
    expect(getByText(/1 teste grátis por cartão/)).toBeTruthy();
    expect(queryByText(/nada é cobrado hoje/i)).toBeNull();
  });

  test("o Brô usa coroa no anual e comemora no mensal", () => {
    const { getByTestId, getByText, getByLabelText, queryByTestId } = render(
      <PlanChoice pending={false} onSubscribe={jest.fn()} />,
    );
    expect(getByTestId("bro-accessory-crowned")).toBeTruthy();
    expect(getByText("Um ano inteiro comigo?")).toBeTruthy();
    fireEvent.press(getByLabelText(/Plano mensal/));
    expect(queryByTestId("bro-accessory-crowned")).toBeNull();
    expect(getByTestId("bro-accessory-celebrating")).toBeTruthy();
    expect(getByText("Bora começar!")).toBeTruthy();
  });

  test("o Brô chama pelo primeiro nome quando sabe", () => {
    const { getByText, getByLabelText } = render(
      <PlanChoice pending={false} onSubscribe={jest.fn()} firstName="Ana" />,
    );
    expect(getByText("Um ano inteiro comigo, Ana?")).toBeTruthy();
    fireEvent.press(getByLabelText(/Plano mensal/));
    expect(getByText("Bora começar, Ana!")).toBeTruthy();
  });

  test("CTA principal fica ocupado e não assina de novo enquanto o checkout abre", () => {
    const onSubscribe = jest.fn();
    const { getByRole } = render(<PlanChoice pending onSubscribe={onSubscribe} />);
    const cta = getByRole("button", { name: /Assinar agora no plano anual/ });
    expect(cta.props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    fireEvent.press(cta);
    expect(onSubscribe).not.toHaveBeenCalled();
  });

  test("o botão de teste fica bloqueado enquanto o checkout abre", () => {
    const onSubscribe = jest.fn();
    const { getByText } = render(<PlanChoice pending onSubscribe={onSubscribe} />);
    fireEvent.press(getByText("Testar 7 dias grátis"));
    expect(onSubscribe).not.toHaveBeenCalled();
  });
});
