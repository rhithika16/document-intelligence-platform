from modules.analysis.gemini_service import generate_analysis


def test_gemini_connection():

    prompt = """
    Explain the following document in one short paragraph:

    Employee Policy

    Employees must follow the company working hours.
    Working hours are from 9 AM to 6 PM.
    Employees should inform their manager before taking leave.
    """

    result = generate_analysis(prompt)

    print("\n========== GEMINI RESPONSE ==========")
    print(result)
    print("=====================================")

    assert result is not None
    assert len(result.strip()) > 0